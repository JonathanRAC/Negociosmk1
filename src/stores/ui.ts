import {create} from 'zustand';
export const useUI = create<{showDetails:boolean; toggle:()=>void}>(set=>({showDetails:false,toggle:()=>set(s=>({showDetails:!s.showDetails}))}));
