/**
 * Finds personal details in text: the 18 kinds of identifier in the HIPAA Safe Harbor list
 * (45 CFR 164.514(b)(2)) and the wider set that ordinary letters, tickets and logs hold. Shared by
 * every tool that hides them. Patterns and word lists only: no model, no network. See README.md
 * for what it cannot find.
 */
export { findCards, findEmails, findIps, findPhones, isIpv6, luhnValid } from './basic';
export { detectPlaced, type PlacedDetail } from './placed';
export { detect, findTerms, leftovers, type DetectOptions } from './detect';
export { HEALTH_KINDS, KINDS, PERSONAL_KINDS, type Kind, type Match } from './kinds';
