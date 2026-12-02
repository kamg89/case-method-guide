import {it,expect} from 'vitest';
import {normalizeEmail,validEmail} from '../supabase/functions/case-guide/email';
it('normalizes roster email case and outer spaces without changing the mailbox',()=>{expect(normalizeEmail(' A.B+tag@Example.test ')).toBe('a.b+tag@example.test');expect(validEmail('a b@example.test')).toBe(false);expect(validEmail('a@example.test')).toBe(true);});
