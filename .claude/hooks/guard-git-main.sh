#!/usr/bin/env bash
# PreToolUse(Bash): block "git commit" / "git push" when the repository the
# command targets has 'main' checked out. Pushing main deploys to production, so
# the work belongs on a feature branch.
#
# The branch is read from the repository the command TARGETS, never from the
# hook's own working directory. Claude Code always runs this hook in the project
# directory: for a command issued against a git worktree, the payload's "cwd",
# $CLAUDE_PROJECT_DIR and "pwd" alike still point at the main checkout, which is
# the one sitting on 'main'. A guard that trusts them blocks every commit made in
# a worktree, none of which touch main. So "git -C <path>" and a leading
# "cd <path>" are parsed out of the command, and the path they name is the
# repository whose branch decides.
set -euo pipefail

input="$(cat)"

# Cheap pre-filter: with no "git" followed by "commit"/"push" anywhere in the
# payload there is nothing to guard, and most Bash calls stop here. A git
# subcommand always trails the word "git", including "git -C <path> commit",
# which the previous version of this pre-filter let through untouched.
case "$input" in
  *git*commit* | *git*push*) ;;
  *) exit 0 ;;
esac

# Prints the repositories this command would commit to or push from, one
# absolute path per line. Shell quoting is honoured, so a commit message that
# mentions "git push" stays text instead of becoming a second invocation, and a
# path this hook cannot resolve (a variable, a substitution) leaves the target
# where it was, which errs towards blocking.
#
# Read rather than substituted: bash 3.2, which is what /usr/bin/env bash finds
# on a stock macOS, mis-parses a quoted here-document nested in a command
# substitution.
IFS= read -r -d '' target_repository_parser <<'PARSER' || true
const { readFileSync } = require("node:fs");
const { homedir } = require("node:os");
const path = require("node:path");

/** git's own options that move the repository it acts on. */
const RETARGETING_OPTIONS = new Set(["-C", "--git-dir"]);

/** git's own options that consume the next word when not glued on with "=". */
const OPTIONS_WITH_VALUE = new Set([
  "-C",
  "-c",
  "--config-env",
  "--exec-path",
  "--git-dir",
  "--namespace",
  "--super-prefix",
  "--work-tree",
]);

const GUARDED_SUBCOMMANDS = new Set(["commit", "push"]);
const OPERATOR_CHARACTERS = ";|&()";
const BACKTICK = "`";

/** The command as words and operators, with quotes stripped and remembered. */
function tokenize(command) {
  const tokens = [];
  let value = null;
  let quoted = false;
  let openQuote = null;

  const flushWord = () => {
    if (value !== null) {
      tokens.push({ operator: false, quoted, value });
      value = null;
      quoted = false;
    }
  };

  for (let index = 0; index < command.length; index += 1) {
    const character = command[index];

    if (openQuote !== null) {
      if (character === openQuote) {
        openQuote = null;
      } else if (openQuote === '"' && character === "\\") {
        index += 1;
        value += command[index] ?? "";
      } else {
        value += character;
      }
      continue;
    }

    if (character === '"' || character === "'") {
      openQuote = character;
      quoted = true;
      value ??= "";
      continue;
    }

    if (character === "\\") {
      index += 1;
      value = (value ?? "") + (command[index] ?? "");
      continue;
    }

    if (/\s/.test(character)) {
      flushWord();
      continue;
    }

    if (OPERATOR_CHARACTERS.includes(character)) {
      flushWord();
      let operator = character;
      // Keep "&&" and "||" whole, so they read as one boundary.
      while (command[index + 1] === character) {
        operator += character;
        index += 1;
      }
      tokens.push({ operator: true, quoted: false, value: operator });
      continue;
    }

    value = (value ?? "") + character;
  }

  flushWord();
  return tokens;
}

/**
 * An absolute directory, or null when the word cannot be resolved without
 * running a shell. Callers keep the directory they already had in that case:
 * checking the project directory again is the conservative answer.
 */
function resolveDirectory(base, given) {
  if (given === undefined || given.includes("$") || given.includes(BACKTICK)) {
    return null;
  }
  const expanded = given === "~" || given.startsWith("~/") ? path.join(homedir(), given.slice(1)) : given;
  return path.resolve(base, expanded);
}

/** A long option splits on its "=", a short one glues its value straight on. */
function splitOption(word) {
  if (word.startsWith("--")) {
    const separator = word.indexOf("=");
    return separator === -1
      ? { inline: null, name: word }
      : { inline: word.slice(separator + 1), name: word.slice(0, separator) };
  }
  return word.length > 2 ? { inline: word.slice(2), name: word.slice(0, 2) } : { inline: null, name: word };
}

function wordAt(tokens, index) {
  const token = tokens[index];
  return token === undefined || token.operator ? undefined : token.value;
}

/**
 * The repository one git invocation acts on, or null when its subcommand is not
 * one this guard cares about. Walks git's own options first, because the
 * subcommand only starts after them.
 */
function readGuardedRepository({ directory, startIndex, tokens }) {
  let repository = directory;
  let index = startIndex + 1;

  while (index < tokens.length) {
    const word = wordAt(tokens, index);
    if (word === undefined || !word.startsWith("-")) {
      break;
    }
    const { inline, name } = splitOption(word);
    if (RETARGETING_OPTIONS.has(name)) {
      // Relative to wherever an earlier option left it, exactly as git reads a
      // second -C.
      repository = resolveDirectory(repository, inline ?? wordAt(tokens, index + 1)) ?? repository;
    }
    index += inline === null && OPTIONS_WITH_VALUE.has(name) ? 2 : 1;
  }

  const subcommand = wordAt(tokens, index);
  return subcommand !== undefined && GUARDED_SUBCOMMANDS.has(subcommand) ? repository : null;
}

function readTargetRepositories({ command, cwd }) {
  const tokens = tokenize(command);
  const repositories = new Set();
  let directory = cwd;

  for (const [index, token] of tokens.entries()) {
    if (token.operator || token.quoted) {
      continue;
    }

    // A cd is honoured only where a command can start, so the word "cd" sitting
    // inside an argument cannot send the check at some other repository.
    if (token.value === "cd" && (index === 0 || tokens[index - 1].operator)) {
      directory = resolveDirectory(directory, wordAt(tokens, index + 1)) ?? directory;
      continue;
    }

    // A git anywhere counts: "sudo git commit", "xargs git push" and friends all
    // still reach a repository.
    if (path.basename(token.value) !== "git") {
      continue;
    }

    const repository = readGuardedRepository({ directory, startIndex: index, tokens });
    if (repository !== null) {
      repositories.add(repository);
    }
  }

  return [...repositories];
}

const payload = JSON.parse(readFileSync(0, "utf8"));
const command = String(payload?.tool_input?.command ?? "");
const cwd = String(payload?.cwd ?? process.cwd());
process.stdout.write(
  readTargetRepositories({ command, cwd })
    .map((repository) => `${repository}\n`)
    .join("")
);
PARSER

# A parser that cannot answer falls back to the project directory, so a broken
# guard blocks rather than waving a commit to main through.
targets="$(printf '%s' "$input" | node -e "$target_repository_parser" 2>/dev/null || printf '%s\n' "${CLAUDE_PROJECT_DIR:-$PWD}")"
[ -n "$targets" ] || exit 0

while IFS= read -r repository; do
  [ -n "$repository" ] || continue
  branch="$(git -C "$repository" rev-parse --abbrev-ref HEAD 2>/dev/null || echo "")"
  [ "$branch" = "main" ] || continue
  {
    echo "BLOCKED: '$repository' has 'main' checked out, and pushing main deploys to PRODUCTION."
    echo "Create a feature branch first (git checkout -b <type>/<scope>-<desc>), commit/push there, then open a PR."
    echo "Working in a git worktree? Name it: git -C <worktree> commit ... . This hook always runs in"
    echo "${CLAUDE_PROJECT_DIR:-$PWD}, so it reads the branch of the repository the command targets, not its own."
  } >&2
  exit 2
done <<TARGETS
$targets
TARGETS

exit 0
