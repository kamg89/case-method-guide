import * as current from './lesson.ts';
import * as legacy from './lesson-v3.ts';
export function lessonFor(version:string){
 if(version===current.LESSON_VERSION)return current;
 if(version===legacy.LESSON_VERSION)return legacy;
 throw new Error('This lesson version is not supported. Please contact your instructor.');
}
