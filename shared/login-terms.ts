// Keep published versions immutable so acceptance records have a stable meaning.
export const TERMS_VERSION='honor-2026-12-02-v1';
export const loginTerms=[
 ['My own identity','I am signing in with my own email address from the class roster. I will not sign in as another student or let someone complete this exercise for me.'],
 ['Honest work','The responses I submit will reflect reasoning I can explain. I will not present another person’s answers as my own.'],
 ['AI assistance','AI assistance is allowed in this guide with disclosure. I will disclose any use in the exercise and check its claims against the case.'],
 ['Participation records','I understand that my instructor can review my responses, revisions, completion, AI disclosure, and activity estimates. These estimates do not prove attention or authorship. Records, including this acceptance, remain until instructor deletion.'],
 ['Responsible use','I will respect others’ privacy and report access or record errors to my instructor. Completion means submitting the required steps; it does not mean my reasoning has been graded or confirmed correct.'],
] as const;
