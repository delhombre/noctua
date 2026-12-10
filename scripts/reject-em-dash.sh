#!/usr/bin/env bash
# pre-commit sensor: refuse to ADD an em-dash (U+2014).
#
# CLAUDE.md bans the character in everything we write, and it kept coming back
# because nothing checked. Only staged additions are inspected, so the many
# deliberate occurrences already in the tree never block a commit that leaves
# them alone, and the check costs one `git diff` regardless of repo size.
#
# Two kinds of exception, both narrow:
#   1. Paths that quote the character in order to forbid it, plus vendored
#      files nobody here wrote (an upstream update would only put them back).
#   2. A bare quoted glyph ("—" or "—:—") anywhere in the line, which is a
#      "no data" value in a metric card, not prose.
#
# The arguments are a trigger, not a filter: lefthook passes {staged_files},
# which names only the NEW path of a renamed file. Limiting `git diff` to that
# path hides the deletion of the old path, so rename detection cannot pair them
# and git prints the whole file as fresh additions, blocking a pure rename of any
# file that already contains the character. Diff the entire staged set with -M
# instead: a rename then shows as a similarity header with no added lines.
set -euo pipefail

[ "$#" -gt 0 ] || exit 0

git diff --cached -U0 -M | perl -CSD -e '
use strict;
use warnings;

my @exempt_paths = (
    qr{^CLAUDE\.md$},                        # states the rule, so it quotes the character
    qr{^\.claude/agents/tech-writer\.md$},   # same
    qr{^\.claude/skills/},                   # vendored skill packs
    qr{^docs/mcp-sdk\.md$},                  # verbatim copy of the upstream SDK README
);

my $file = "";
my $exempt = 0;
my %offences;
my @order;

while (my $line = <STDIN>) {
    if ($line =~ m{^\+\+\+ b/(.*)$}) {
        $file = $1;
        $exempt = grep { $file =~ $_ } @exempt_paths;
        next;
    }
    next if $exempt || $file eq "";
    next unless $line =~ /^\+/ && $line !~ /^\+\+\+/;

    my $body = $line;
    chomp $body;
    $body =~ s/^\+//;

    # Drop the allowed no-data glyphs before looking for anything left over.
    my $scan = $body;
    $scan =~ s/(["\x27`])\x{2014}(?::\x{2014})?\1//g;
    next unless $scan =~ /\x{2014}/;

    push @order, $file unless exists $offences{$file};
    push @{ $offences{$file} }, $body;
}

exit 0 unless @order;

print STDERR "\nBLOCKED: these staged lines add an em-dash (U+2014):\n\n";
for my $name (@order) {
    print STDERR "  $name\n";
    for my $body (@{ $offences{$name} }) {
        $body =~ s/^\s+//;
        $body = substr($body, 0, 120) . "..." if length($body) > 120;
        print STDERR "    $body\n";
    }
}
print STDERR <<"MSG";

The repo bans the character in everything we write: code, UI copy, comments,
docs, commit messages. Use a comma, a colon, parentheses, or two sentences.

A bare quoted "\x{2014}" stays allowed as a no-data glyph. For a genuinely new
exception, add it to \@exempt_paths in scripts/reject-em-dash.sh and say why.
MSG
exit 1
'
