export type Locale = 'zh-Hans' | 'zh-Hant' | 'en'
export type LocalizedText = Record<Locale, string>
export type PrayerId = 'sign-of-cross' | 'apostles-creed' | 'our-father' | 'hail-mary' | 'glory-be' | 'fatima-prayer' | 'hail-holy-queen' | 'final-prayer'
export type ReviewStatus = 'verified' | 'needs-review' | 'pending' | 'blocked'
export type LicenseStatus = 'public-domain' | 'permission-granted' | 'user-provided' | 'unknown' | 'permission-required' | 'traditional-formula'
export interface PrayerTranslation { id:PrayerId; type:'prayer'; language:Locale; title:string; text:string|null; sourceUrl:string|null; sourceTitle:string|null; alternateSources:string[]; licenseStatus:LicenseStatus; reviewStatus:ReviewStatus; reviewNotes:string }
export interface PrayerContent { id:PrayerId; translations:Record<Locale,PrayerTranslation> }
export type MysteryGroup = 'joyful' | 'luminous' | 'sorrowful' | 'glorious'
export type ReferenceType = 'direct-narrative' | 'thematic'
export interface MysteryContent { id:string; groupId:MysteryGroup; order:number; title:LocalizedText; scriptureReferences:string[]; referenceType:ReferenceType; meditationSummary:LocalizedText|null; additionalMeditation?:Partial<LocalizedText>|null; source:string; reviewStatus:ReviewStatus; reviewNotes:string }
export interface ScriptureContent { id:string; reference:LocalizedText; text:LocalizedText|null; source?:string; verified:boolean }
