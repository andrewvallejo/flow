/** Which of the written sample forms a page carries */
export type PageKind =
    | 'welcome'
    | 'about'
    | 'pieces'
    | 'firing'
    | 'done'
    | 'blank';

export interface Page {
    /** Stable id, also used as the URL hash */
    id: string;
    /** Shown on the chip and as the sheet heading */
    name: string;
    /** Decides the body and fields of the sheet */
    kind: PageKind;
}
