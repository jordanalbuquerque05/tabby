import { Injectable } from '@angular/core'
import { TerminalColorSchemeProvider } from './api/colorSchemeProvider'
import { TerminalColorScheme } from 'tabby-core'

@Injectable({ providedIn: 'root' })
export class DefaultColorSchemes extends TerminalColorSchemeProvider {
    static termiusDarkColorScheme: TerminalColorScheme = {
        name: 'Termius Dark',
        foreground: '#00ff41',
        background: '#0a0e12',
        cursor: '#00ff41',
        selection: '#00ff4155',
        colors: [
            '#222b38',
            '#f24e50',
            '#008f11',
            '#eca855',
            '#08639f',
            '#c13282',
            '#2091f6',
            '#e2e8e4',
            '#607068',
            '#ff7375',
            '#00ff41',
            '#fdc47d',
            '#6ba0c3',
            '#ff7dc5',
            '#44a7ff',
            '#ffffff',
        ],
    }

    static defaultColorScheme: TerminalColorScheme = DefaultColorSchemes.termiusDarkColorScheme

    static tabbyDefaultColorScheme: TerminalColorScheme = {
        name: 'Tabby Default',
        foreground: '#cacaca',
        background: '#171717',
        cursor: '#bbbbbb',
        colors: [
            '#000000',
            '#ff615a',
            '#b1e969',
            '#ebd99c',
            '#5da9f6',
            '#e86aff',
            '#82fff7',
            '#dedacf',
            '#313131',
            '#f58c80',
            '#ddf88f',
            '#eee5b2',
            '#a5c7ff',
            '#ddaaff',
            '#b7fff9',
            '#ffffff',
        ],
    }

    static defaultLightColorScheme: TerminalColorScheme = {
        name: 'Tabby Default Light',
        foreground: '#4d4d4c',
        background: '#ffffff',
        cursor: '#4d4d4c',
        colors: [
            '#000000',
            '#c82829',
            '#718c00',
            '#eab700',
            '#4271ae',
            '#8959a8',
            '#3e999f',
            '#ffffff',
            '#000000',
            '#c82829',
            '#718c00',
            '#eab700',
            '#4271ae',
            '#8959a8',
            '#3e999f',
            '#ffffff',
        ],
    }

    async getSchemes (): Promise<TerminalColorScheme[]> {
        return [
            DefaultColorSchemes.termiusDarkColorScheme,
            DefaultColorSchemes.tabbyDefaultColorScheme,
            DefaultColorSchemes.defaultLightColorScheme,
        ]
    }
}
