import { Inject, Injectable } from '@angular/core'
import { Subject, Observable } from 'rxjs'
import Color from 'color'
import { ConfigService } from '../services/config.service'
import { TerminalColorScheme, Theme } from '../api/theme'
import { PlatformService, PlatformTheme } from '../api/platform'
import { NewTheme, TermiusDarkTheme } from '../theme'

@Injectable({ providedIn: 'root' })
export class ThemesService {
    get themeChanged$ (): Observable<Theme> { return this.themeChanged }
    private themeChanged = new Subject<Theme>()

    private styleElement: HTMLElement|null = null
    private rootElementStyleBackup = ''

    /** @hidden */
    private constructor (
        private config: ConfigService,
        private standardTheme: NewTheme,
        private defaultTermiusTheme: TermiusDarkTheme,
        private platform: PlatformService,
        @Inject(Theme) private themes: Theme[],
    ) {
        this.rootElementStyleBackup = document.documentElement.style.cssText
        this.applyTheme(defaultTermiusTheme)
        this.applyThemeVariables()
        config.ready$.toPromise().then(() => {
            this.applyCurrentTheme()
            this.applyThemeVariables()
            platform.themeChanged$.subscribe(() => {
                this.applyCurrentTheme()
                this.applyThemeVariables()
            })
            config.changed$.subscribe(() => {
                this.applyCurrentTheme()
                this.applyThemeVariables()
            })
        })
    }

    private getConfigStoreOrDefaults (): any {
        /// Theme service is active before the vault is unlocked and config is available
        return this.config.store ?? this.config.getDefaults()
    }

    private applyThemeVariables () {
        const currentTheme = this.findCurrentTheme()
        const isTermiusTheme = currentTheme instanceof TermiusDarkTheme
        if (!currentTheme.followsColorScheme && !isTermiusTheme) {
            document.documentElement.style.cssText = this.rootElementStyleBackup
        }

        const theme = this._getActiveColorScheme()
        const isDark = isTermiusTheme ? true : Color(theme.background).luminosity() < Color(theme.foreground).luminosity()

        function more (some, factor) {
            if (isDark) {
                return Color(some).darken(factor)
            }
            return Color(some).lighten(factor)
        }

        function less (some, factor) {
            if (!isDark) {
                return Color(some).darken(factor)
            }
            return Color(some).lighten(factor)
        }

        const uiBg = isTermiusTheme ? '#141729' : theme.background
        const uiFg = isTermiusTheme ? '#e2e3e8' : theme.foreground

        let background = Color(uiBg)
        if (this.getConfigStoreOrDefaults().appearance.vibrancy) {
            background = background.fade(0.6)
        }
        // const background = theme.background
        const backgroundMore = isTermiusTheme ? '#1d2033' : more(background.string(), 0.25).string()
        // const backgroundMore =more(theme.background, 0.25).string()
        const accentIndex = 4
        const vars: Record<string, string> = {}
        const contrastPairs: string[][] = []

        vars['--body-bg'] = background.string()
        if (currentTheme.followsColorScheme || isTermiusTheme) {
            vars['--bs-body-bg'] = uiBg
            vars['--bs-body-color'] = uiFg
            vars['--bs-black'] = isTermiusTheme ? '#141729' : theme.colors[0]
            vars['--bs-red'] = isTermiusTheme ? '#f24e50' : theme.colors[1]
            vars['--bs-green'] = isTermiusTheme ? '#21b568' : theme.colors[2]
            vars['--bs-yellow'] = isTermiusTheme ? '#eca855' : theme.colors[3]
            vars['--bs-blue'] = isTermiusTheme ? '#2091f6' : theme.colors[4]
            vars['--bs-purple'] = isTermiusTheme ? '#c13282' : theme.colors[5]
            vars['--bs-cyan'] = isTermiusTheme ? '#3ed7be' : theme.colors[6]
            vars['--bs-gray'] = isTermiusTheme ? '#8d91a5' : theme.colors[7]
            vars['--bs-gray-dark'] = isTermiusTheme ? '#32364a' : theme.colors[8]

            contrastPairs.push(['--bs-body-bg', '--bs-body-color'])

            vars['--theme-fg-more-2'] = isTermiusTheme ? '#5a5e73' : more(uiFg, 0.5).string()
            vars['--theme-fg-more'] = isTermiusTheme ? '#8d91a5' : more(uiFg, 0.25).string()
            vars['--theme-fg'] = uiFg
            vars['--theme-fg-less'] = isTermiusTheme ? '#f0f1f5' : less(uiFg, 0.25).string()
            vars['--theme-fg-less-2'] = isTermiusTheme ? '#ffffff' : less(uiFg, 0.5).string()

            vars['--theme-bg-less-2'] = isTermiusTheme ? '#32364a' : less(uiBg, 0.5).string()
            vars['--theme-bg-less'] = isTermiusTheme ? '#282b3d' : less(uiBg, 0.25).string()
            vars['--theme-bg'] = uiBg
            vars['--theme-bg-more'] = backgroundMore
            vars['--theme-bg-more-2'] = isTermiusTheme ? '#101322' : more(backgroundMore, 0.25).string()

            contrastPairs.push(['--theme-bg', '--theme-fg'])
            contrastPairs.push(['--theme-bg-less', '--theme-fg-less'])
            contrastPairs.push(['--theme-bg-less-2', '--theme-fg-less-2'])
            contrastPairs.push(['--theme-bg-more', '--theme-fg-more'])
            contrastPairs.push(['--theme-bg-more-2', '--theme-fg-more-2'])

            const themeColors = isTermiusTheme
                ? {
                    primary: '#21b568',
                    secondary: '#282b3d',
                    tertiary: '#1d2033',
                    warning: '#eca855',
                    danger: '#f24e50',
                    success: '#21b568',
                    info: '#2091f6',
                    dark: '#141729',
                    light: '#8d91a5',
                    link: '#21b568',
                }
                : {
                    primary: theme.colors[accentIndex],
                    secondary: isDark
                        ? less(theme.background, 0.5).string()
                        : less(theme.background, 0.125).string(),
                    tertiary: more(theme.background, 0.75).string(),
                    warning: theme.colors[3],
                    danger: theme.colors[1],
                    success: theme.colors[2],
                    info: theme.colors[4],
                    dark: more(theme.background, 0.75).string(),
                    light: more(theme.foreground, 0.5).string(),
                    link: theme.colors[8], // for .btn-link
                }

            for (const [key, color] of Object.entries(themeColors)) {
                vars[`--bs-${key}-bg`] = more(color, 0.5).string()
                vars[`--bs-${key}-color`] = less(color, 0.5).string()
                vars[`--bs-${key}`] = color
                vars[`--bs-${key}-rgb`] = Color(color).rgb().array().join(', ')
                vars[`--theme-${key}-more-2`] = more(color, 1).string()
                vars[`--theme-${key}-more`] = more(color, 0.5).string()
                vars[`--theme-${key}`] = color
                vars[`--theme-${key}-less`] = less(color, 0.25).string()
                vars[`--theme-${key}-less-2`] = less(color, 0.75).string()
                vars[`--theme-${key}-fg`] = more(color, 3).string()

                vars[`--theme-${key}-active-bg`] = less(color, 1).string()
                vars[`--theme-${key}-active-fg`] = more(color, 1).string()

                contrastPairs.push([`--theme-${key}`, `--theme-${key}-fg`])
                contrastPairs.push([`--theme-${key}-active-bg`, `--theme-${key}-active-fg`])
            }

            const switchBackground = isTermiusTheme ? '#21b568' : less(theme.colors[accentIndex], 0.25).string()
            vars['--bs-form-switch-bg'] = `url("data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%27-4 -4 8 8%27%3e%3ccircle r=%273%27 fill=%27${switchBackground}%27/%3e%3c/svg%3e")`
        }

        vars['--spaciness'] = this.getConfigStoreOrDefaults().appearance.spaciness

        for (const [bg, fg] of contrastPairs) {
            const colorBg = Color(vars[bg]).hsl()
            const colorFg = Color(vars[fg]).hsl()
            const bgContrast = colorBg.contrast(colorFg)
            if (bgContrast < this.getConfigStoreOrDefaults().terminal.minimumContrastRatio) {
                vars[fg] = this.ensureContrast(colorFg, colorBg).string()
            }
        }

        for (const [key, value] of Object.entries(vars)) {
            document.documentElement.style.setProperty(key, value)
        }

        document.body.classList.toggle('no-animations', !this.getConfigStoreOrDefaults().accessibility.animations)
    }

    private ensureContrast (color: ReturnType<typeof Color>, against: ReturnType<typeof Color>): ReturnType<typeof Color> {
        const a = this.increaseContrast(color, against, 1.1)
        const b = this.increaseContrast(color, against, 0.9)
        return a.contrast(against) > b.contrast(against) ? a : b
    }

    private increaseContrast (color: ReturnType<typeof Color>, against: ReturnType<typeof Color>, step=1.1): ReturnType<typeof Color> {
        color = color.hsl()
        let lightness = Math.max(color.lightness(), 0.01)
        color = color.lightness(lightness)
        while (
            (step < 1 && lightness > 1 ||
             step > 1 && lightness < 99) &&
             color.contrast(against) < this.getConfigStoreOrDefaults().terminal.minimumContrastRatio) {
            lightness *= step
            color = color.lightness(lightness)
        }
        return color
    }

    findTheme (name: string): Theme|null {
        return this.config.enabledServices(this.themes).find(x => x.name === name) ?? null
    }

    findCurrentTheme (): Theme {
        return this.findTheme(this.getConfigStoreOrDefaults().appearance.theme) ?? this.defaultTermiusTheme ?? this.standardTheme
    }

    /// @hidden
    _getActiveColorScheme (): TerminalColorScheme {
        let theme: PlatformTheme = 'dark'
        if (this.getConfigStoreOrDefaults().appearance.colorSchemeMode === 'light') {
            theme = 'light'
        } else if (this.getConfigStoreOrDefaults().appearance.colorSchemeMode === 'auto') {
            theme = this.platform.getTheme()
        }

        if (theme === 'light') {
            return this.getConfigStoreOrDefaults().terminal.lightColorScheme as TerminalColorScheme
        } else {
            return this.getConfigStoreOrDefaults().terminal.colorScheme as TerminalColorScheme
        }
    }

    applyTheme (theme: Theme): void {
        if (!this.styleElement) {
            this.styleElement = document.createElement('style')
            this.styleElement.setAttribute('id', 'theme')
            document.querySelector('head')!.appendChild(this.styleElement)
        }
        this.styleElement.textContent = theme.css
        document.querySelector('style#custom-css')!.innerHTML = this.getConfigStoreOrDefaults().appearance.css
        this.themeChanged.next(theme)
    }

    private applyCurrentTheme (): void {
        this.applyTheme(this.findCurrentTheme())
    }
}
