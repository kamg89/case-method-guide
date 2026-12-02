import {it,expect} from 'vitest';
import {passwordHash,verifyPassword} from '../supabase/functions/case-guide/password';
it('salts password hashes and checks exact passwords without accepting malformed hashes',async()=>{
 const one=await passwordHash('synthetic test password'),two=await passwordHash('synthetic test password');
 expect(one).not.toBe(two);expect(one).not.toContain('synthetic');
 expect(await verifyPassword('synthetic test password',one)).toBe(true);
 expect(await verifyPassword('wrong password',one)).toBe(false);
 expect(await verifyPassword('synthetic test password ',one)).toBe(false);
 expect(await verifyPassword('synthetic test password','bad-format')).toBe(false);
});
