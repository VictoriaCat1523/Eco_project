import type { Metadata } from 'next';
import GardenClient from './GardenClient';
export const metadata:Metadata={title:'Мой экосад | Trio',description:'Выращивай виртуальные растения за эко-монеты.'};
export default function GardenPage(){return <GardenClient/>;}
