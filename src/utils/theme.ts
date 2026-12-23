const STORAGE_KEY = 'flow.theme';

export type Theme = 'day' | 'night';

/** Runs in the head, before anything is painted */
export const themeScript = `(function(){var t;try{t=localStorage.getItem('${STORAGE_KEY}')}catch(e){}if(t!=='day'&&t!=='night')t=matchMedia('(prefers-color-scheme: dark)').matches?'night':'day';document.documentElement.dataset.theme=t})()`;

export const readTheme = (): Theme =>
    document.documentElement.dataset.theme === 'night' ? 'night' : 'day';

/** True once someone has pressed the switch */
export const hasChosenTheme = () => {
    try {
        return localStorage.getItem(STORAGE_KEY) !== null;
    } catch {
        return false;
    }
};

export const chooseTheme = (theme: Theme) => {
    try {
        localStorage.setItem(STORAGE_KEY, theme);
    } catch {
        // The switch still works without saving
    }
    const apply = () => {
        document.documentElement.dataset.theme = theme;
    };
    if (document.startViewTransition) document.startViewTransition(apply);
    else apply();
};
