# us-contract

What a United States contract needs beyond the wording a tool writes for itself: the state it is
governed by, how disputes are settled, and the handful of state rules strict enough to change what
a document may say. Used by the agreement generators in `src/tools/business/`, on top of
`@/engines/agreement-document`.

Choosing a state is optional. With `usState: 'none'` every helper returns the neutral wording the
generators had before, so a document for another country still reads correctly.

- `states.ts`: the fifty states and the District of Columbia, and how a sentence names them
  (`stateLaw('VA')` is “the Commonwealth of Virginia”).
- `rules.ts`: the state rules, each with its citation. Nothing else in the engine knows a rule.
- `index.ts`: the shared controls (`stateField`, `countyField`, `disputesField`,
  `attorneyFeesField`, `juryWaiverField`, `forceMajeureField`), the closing clauses
  (`closingClauses`, `noticesClause`, `forceMajeureClause`), `stateNotarization`, and the cautions
  shown beside a document (`closingWarnings`, `warn`).

A rule does one of two things. Where the law leaves no choice, it changes the document: a clause is
left out, a number is replaced, a certificate is swapped. Where it depends on facts the tool cannot
know, it adds a caution beside the document and leaves the wording alone.

## The rules, and where each comes from

**None of this has been checked by a lawyer.** Every row needs verifying against the current text
of the source before the generators are relied on, and again whenever a legislature sits. The table
covers only the strictest and most common rules; a state that is not listed is not thereby free of
rules.

| Rule                                      | States and effect                                                                                                                                                                               | Source                                                                                                                                                                                                                               |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Employee non-compete is void              | CA, MN, ND, OK: clause left out, caution shown                                                                                                                                                  | Cal. Bus. & Prof. Code § 16600; Minn. Stat. § 181.988; N.D. Cent. Code § 9-08-06; Okla. Stat. tit. 15, § 219A                                                                                                                        |
| Customer non-solicit is void              | CA, ND: clause left out, caution shown                                                                                                                                                          | Edwards v. Arthur Andersen LLP, 44 Cal. 4th 937 (2008); N.D. Cent. Code § 9-08-06                                                                                                                                                    |
| Pre-dispute jury waiver is not enforced   | CA, GA: clause left out, caution shown                                                                                                                                                          | Grafton Partners v. Superior Court, 36 Cal. 4th 944 (2005); Bank South, N.A. v. Howard, 264 Ga. 339 (1994)                                                                                                                           |
| Employee invention assignment is limited  | CA, DE, IL, KS, MN, NC, NJ, NY, UT, WA: statutory notice added to the clause                                                                                                                    | The statute named in `INVENTION_STATUTES`                                                                                                                                                                                            |
| Freelance contracts must be written       | CA ($250), IL ($500), NY ($800): caution shown                                                                                                                                                  | Cal. Bus. & Prof. Code § 18100 and following; 820 ILCS 193; N.Y. Labor Law § 191-d                                                                                                                                                   |
| Security deposit cap and return deadline  | CA 1 month / 21 days; MA 1 / 30; NJ 1.5 / 30; NY 1 / 14; TX 30 days; WA 30 days: deadline written in, cap cautioned                                                                             | Cal. Civ. Code § 1950.5; Mass. Gen. Laws ch. 186, § 15B; N.J. Stat. §§ 46:8-21.1, 46:8-21.2; N.Y. Gen. Oblig. Law § 7-108; Tex. Prop. Code § 92.103; RCW 59.18.280                                                                   |
| Residential late fee grace period and cap | MA 30 days; NY 5 days and a cap; TX 2 days: grace period never shorter than the rule, cap cautioned                                                                                             | Mass. Gen. Laws ch. 186, § 15B(1)(c); N.Y. Real Prop. Law § 238-a; Tex. Prop. Code § 92.019                                                                                                                                          |
| Landlord’s notice before entry            | AZ, MA, WA 48 hours; 24 hours elsewhere as a default, not a rule                                                                                                                                | Ariz. Rev. Stat. § 33-1343; 105 CMR 410.003(E); RCW 59.18.150                                                                                                                                                                        |
| Tenant’s repair and deduct                | CA, MA, NJ, NY, TX, WA: caution shown describing the state’s own right; the lease clause adds to it and never replaces it                                                                       | Cal. Civ. Code §§ 1942, 1942.1; Mass. Gen. Laws ch. 111, § 127L; Marini v. Ireland, 56 N.J. 130 (1970); N.Y. Real Prop. Law §§ 235-a, 235-b; Tex. Prop. Code §§ 92.056, 92.0561; RCW 59.18.070, 59.18.100                            |
| Assistance animals                        | CA, FL, NJ, NY, TX: caution shown, plus a general caution that federal guidance changed in 2026 (HUD withdrew FHEO-2020-01, 91 Fed. Reg. 17291, and issued an enforcement memo on May 22, 2026) | Cal. Code Regs. tit. 2, § 12185; Fla. Stat. § 760.27; N.J.A.C. 13:13-3.4 and N.J. Division on Civil Rights fact sheet on emotional support animals (Oct. 6, 2022); N.Y. Exec. Law § 296(18); Tex. Hum. Res. Code §§ 121.003, 121.006 |
| Tenant’s own locks                        | NY, TX: caution shown                                                                                                                                                                           | N.Y. Mult. Dwell. Law § 51-c; Tex. Prop. Code §§ 92.153, 92.163                                                                                                                                                                      |
| General usury ceiling for a private loan  | CA 10%, FL 18%, IL 9%, MA 20%, NJ 16%, NY 16%, WA 12%: caution shown when a rate is higher                                                                                                      | The provision named in `USURY`                                                                                                                                                                                                       |
| At-will employment is limited             | MT: caution shown                                                                                                                                                                               | Mont. Code § 39-2-901 and following                                                                                                                                                                                                  |
| Notary certificate wording is fixed       | CA: statutory acknowledgment used in place of the general one                                                                                                                                   | Cal. Civ. Code § 1189                                                                                                                                                                                                                |

Texas also requires a lease to state the tenant’s repair remedies in bold or underlined print (Tex.
Prop. Code § 92.056(g)). The document model has no bold or underline, so the lease only cautions
about it.

Federal wording that does not vary by state lives in the tool that uses it: the trade secret
immunity notice (18 U.S.C. § 1833(b)) in the NDA, the lead-based paint warning (42 U.S.C. § 4852d,
24 C.F.R. part 35) in the lease, and the odometer statement (49 U.S.C. § 32705, 49 C.F.R. part 580)
in the bill of sale.

## Adding a rule

Add the state to the table in `rules.ts` with its citation in a comment or a `source` field, add the
row above, and cover it in `index.test.ts`. If the rule needs a sentence, the sentence goes in
`strings.ts`.
