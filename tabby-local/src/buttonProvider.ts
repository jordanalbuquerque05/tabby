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
                    const items: ToolbarButton[] = [
                        {
                            icon: plusIcon,
                            title: this.label('Novo terminal', 'New terminal'),
                            sublabel: 'Ctrl+Shift+T',
                            click: () => {
                                this.terminal.openTab()
                            },
                        },
                        {
                            title: this.label('Novo workspace', 'New workspace'),
                            sublabel: 'Painéis divididos',
                            click: () => {
                                this.workspace.createWorkspace()
                            },
                        },
                        {
                            title: this.label('Novo workspace em nova janela', 'New workspace in new window'),
                            sublabel: 'Outra tela',
                            click: () => {
                                this.hostApp.newWindow({ createWorkspace: true })
                            },
                        },
                        {
                            title: this.label('Nova janela', 'New window'),
                            sublabel: 'Ctrl+Shift+N',
                            click: () => {
                                this.hostApp.newWindow()
                            },
                        },
                        { title: '---' },
                        {
                            title: this.label('Adicionar terminal ao workspace atual', 'Add terminal to current workspace'),
                            click: () => {
                                this.workspace.addTerminalToCurrentWorkspace('r', false)
                            },
                        },
                        {
                            title: this.label('Adicionar perfil ao workspace atual...', 'Add profile to current workspace...'),
                            click: () => {
                                this.workspace.addTerminalToCurrentWorkspace('r', true)
                            },
                        },
                        {
                            title: this.label('Abrir perfil...', 'Open profile...'),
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
                                title: this.label('Mover aba atual para nova janela', 'Move current tab to new window'),
                                click: () => {
                                    if (this.app.activeTab) {
                                        this.app.moveTabToNewWindow(this.app.activeTab)
                                    }
                                },
                            },
                        )
                    }

                    return items
                },
            },
        ]
    }
}
