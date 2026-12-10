# policy-document

The shared core of pages a website publishes about itself: privacy policy, terms of service,
cookie policy, refund policy. A policy is a title, an effective date and numbered sections of
paragraphs and bullet lists.

A tool supplies the wording and decides which sections appear. The engine writes the policy as
Markdown (`toMarkdown`), plain text (`toPlainText`) and a complete HTML page with every value
escaped (`toHtmlDocument`), and has the helpers the tools share: `effectiveLine`, `emailWarnings`,
`listLines`.

The interface for these documents is `policyPanels` in `@/ui/agreement`.
