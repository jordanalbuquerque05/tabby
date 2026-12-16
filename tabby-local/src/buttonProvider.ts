/* eslint-disable @typescript-eslint/explicit-module-boundary-types */
import { Injectable } from '@angular/core'
import { ToolbarButtonProvider, ToolbarButton, TranslateService, AppService, HostAppService, ProfilesService, WorkspaceService } from 'tabby-core'
import { TerminalService } from './services/terminal.service'

/** @hidden */
@Injectable()
export class ButtonProvider extends ToolbarButtonProvider {
    constructor (
        private terminal: TerminalService,
        private translate: TranslateService,
        private app: AppService,
        private workspace: WorkspaceService,
        private hostApp: HostAppService,
        private profilesService: ProfilesService,
    ) {
        super()
    }

    private label (pt: string, en: string): string {
        const lang = (this.translate.currentLang || this.translate.defaultLang || '').toLowerCase()
        return lang.startsWith('pt') ? pt : this.translate.instant(en)
    }

    provide (): ToolbarButton[] {
        const plusIcon = require('./icons/plus.svg')
        return [
            {
                icon: plusIcon,
                title: this.label('Novo terminal / workspace', 'New terminal / workspace'),
                touchBarNSImage: 'NSTouchBarAddDetailTemplate',
                click: () => {
                    this.terminal.openTab()
                },
                submenu: async () => {
                    const workspaceIcon = '<svg viewBox="0 0 16 16"><path d="M1.5 2A1.5 1.5 0 0 0 0 3.5v9A1.5 1.5 0 0 0 1.5 14h13a1.5 1.5 0 0 0 1.5-1.5v-9A1.5 1.5 0 0 0 14.5 2h-13zM1 3.5a.5.5 0 0 1 .5-.5h6v10h-6a.5.5 0 0 1-.5-.5v-9zm7.5-.5h6a.5.5 0 0 1 .5.5v4h-6.5V3zm0 5.5H15v4a.5.5 0 0 1-.5.5h-6V8.5z"/></svg>'
                    const profileIcon = '<svg viewBox="0 0 16 16"><path d="M2 3a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V4a1 1 0 0 0-1-1H2zm1.5 2.5h9a.5.5 0 0 1 0 1h-9a.5.5 0 0 1 0-1zm0 2.5h6a.5.5 0 0 1 0 1h-6a.5.5 0 0 1 0-1zm0 2.5h4a.5.5 0 0 1 0 1h-4a.5.5 0 0 1 0-1z"/></svg>'
                    const splitRightIcon = '<svg viewBox="0 0 16 16"><path d="M1.5 2A1.5 1.5 0 0 0 0 3.5v9A1.5 1.5 0 0 0 1.5 14h13a1.5 1.5 0 0 0 1.5-1.5v-9A1.5 1.5 0 0 0 14.5 2h-13zM1 3.5a.5.5 0 0 1 .5-.5H7v10H1.5a.5.5 0 0 1-.5-.5v-9zM8 3h6.5a.5.5 0 0 1 .5.5v9a.5.5 0 0 1-.5.5H8V3z"/></svg>'
                    const splitDownIcon = '<svg viewBox="0 0 16 16"><path d="M1.5 2A1.5 1.5 0 0 0 0 3.5v9A1.5 1.5 0 0 0 1.5 14h13a1.5 1.5 0 0 0 1.5-1.5v-9A1.5 1.5 0 0 0 14.5 2h-13zM1 3.5a.5.5 0 0 1 .5-.5h13a.5.5 0 0 1 .5.5V7H1V3.5zM1 8h14v4.5a.5.5 0 0 1-.5.5h-13a.5.5 0 0 1-.5-.5V8z"/></svg>'
                    const windowIcon = '<svg viewBox="0 0 16 16"><path d="M2 2a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H2zm0 1h12a1 1 0 0 1 1 1v1H1V4a1 1 0 0 1 1-1zm-1 3h14v6a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V6z"/></svg>'
                    const moveWindowIcon = '<svg viewBox="0 0 16 16"><path d="M9.5 2a.5.5 0 0 0 0 1h2.793L7.146 8.146a.5.5 0 1 0 .708.708L13 3.707V6.5a.5.5 0 0 0 1 0v-4a.5.5 0 0 0-.5-.5h-4z"/><path d="M2 4a2 2 0 0 1 2-2h3.5a.5.5 0 0 1 0 1H4a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V8.5a.5.5 0 0 1 1 0V12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4z"/></svg>'

                    const items: ToolbarButton[] = [
                        {
                            title: this.label('Abrir nesta janela', 'Open in this window'),
                        },
                        {
                            icon: plusIcon,
                            title: this.label('Novo terminal', 'New terminal'),
                            sublabel: 'Ctrl+Shift+T',
                            click: () => {
                                this.terminal.openTab()
                            },
                        },
                        {
                            icon: workspaceIcon,
                            title: this.label('Novo workspace', 'New workspace'),
                            sublabel: this.label('Vários painéis na aba', 'Multiple panes in tab'),
                            click: () => {
                                this.workspace.createWorkspace()
                            },
                        },
                        {
                            icon: profileIcon,
                            title: this.label('Escolher perfil...', 'Choose profile...'),
                            sublabel: 'SSH, PowerShell, CMD...',
                            click: async () => {
                                const profile = await this.profilesService.showProfileSelector().catch(() => null)
                                if (profile) {
                                    this.profilesService.launchProfile(profile)
                                }
                            },
                        },
                    ]

                    if (this.app.activeTab) {
                        items.push(
                            { title: '---' },
                            {
                                title: this.label('Dividir aba atual', 'Split current tab'),
                            },
                            {
                                icon: splitRightIcon,
                                title: this.label('Dividir à direita', 'Split right'),
                                sublabel: this.label('Novo painel ao lado', 'New pane beside'),
                                click: () => {
                                    this.workspace.addTerminalToCurrentWorkspace('r', false)
                                },
                            },
                            {
                                icon: splitDownIcon,
                                title: this.label('Dividir abaixo', 'Split down'),
                                sublabel: this.label('Novo painel embaixo', 'New pane below'),
                                click: () => {
                                    this.workspace.addTerminalToCurrentWorkspace('b', false)
                                },
                            },
                            {
                                icon: profileIcon,
                                title: this.label('Dividir com perfil...', 'Split with profile...'),
                                sublabel: this.label('Escolher perfil no painel', 'Choose profile for pane'),
                                click: () => {
                                    this.workspace.addTerminalToCurrentWorkspace('r', true)
                                },
                            },
                        )
                    }

                    items.push(
                        { title: '---' },
                        {
                            title: this.label('Outras janelas', 'Other windows'),
                        },
                        {
                            icon: windowIcon,
                            title: this.label('Nova janela', 'New window'),
                            sublabel: 'Ctrl+Shift+N',
                            click: () => {
                                this.hostApp.newWindow()
                            },
                        },
                        {
                            icon: workspaceIcon,
                            title: this.label('Novo workspace em nova janela', 'New workspace in new window'),
                            sublabel: this.label('Ideal para outro monitor', 'Great for another screen'),
                            click: () => {
                                this.hostApp.newWindow({ createWorkspace: true })
                            },
                        },
                    )

                    if (this.app.activeTab) {
                        items.push({
                            icon: moveWindowIcon,
                            title: this.label('Mover aba atual para nova janela', 'Move current tab to new window'),
                            sublabel: this.label('Destacar aba', 'Detach tab'),
                            click: () => {
                                if (this.app.activeTab) {
                                    this.app.moveTabToNewWindow(this.app.activeTab)
                                }
                            },
                        })
                    }

                    return items
                },
            },
        ]
    }
}
