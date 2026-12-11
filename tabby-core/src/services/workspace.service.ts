import { Injectable } from '@angular/core'
import { BaseTabComponent } from '../components/baseTab.component'
import { SplitDirection, SplitTabComponent } from '../components/splitTab.component'
import { AppService } from './app.service'
import { ConfigService } from './config.service'
import { ProfilesService } from './profiles.service'
import { TabsService } from './tabs.service'

@Injectable({ providedIn: 'root' })
export class WorkspaceService {
    constructor (
        private app: AppService,
        private config: ConfigService,
        private profilesService: ProfilesService,
        private tabsService: TabsService,
    ) { }

    private async createDefaultChildTab (chooseProfile = false): Promise<BaseTabComponent | null> {
        let profile: any = null

        if (chooseProfile) {
            profile = await this.profilesService.showProfileSelector().catch(() => null)
            if (!profile) {
                return null
            }
        } else {
            const profiles = await this.profilesService.getProfiles()
            profile = profiles.find(x => x.id === this.config.store.terminal?.profile)
                ?? profiles.find(x => x.type === 'local' && x.isBuiltin)
                ?? profiles[0]
                ?? null
        }

        if (!profile) {
            return null
        }
        const params = await this.profilesService.newTabParametersForProfile(profile)
        if (!params) {
            return null
        }
        return this.tabsService.create(params)
    }

    async createWorkspace (options?: { title?: string, chooseProfile?: boolean }): Promise<SplitTabComponent> {
        const splitTab = this.tabsService.create({
            type: SplitTabComponent,
            inputs: { isWorkspace: true },
        })
        if (options?.title) {
            splitTab.setCustomTitle(options.title)
        }
        this.app.addTabRaw(splitTab)
        const child = await this.createDefaultChildTab(options?.chooseProfile)
        if (child) {
            await splitTab.addTab(child, null, 'r')
        }
        return splitTab
    }

    async addTerminalToCurrentWorkspace (side: SplitDirection = 'r', chooseProfile = false): Promise<void> {
        const child = await this.createDefaultChildTab(chooseProfile)
        if (!child) {
            return
        }
        const active = this.app.activeTab
        if (active instanceof SplitTabComponent) {
            active.isWorkspace = true
            await active.addTab(child, active.getFocusedTab(), side)
            this.app.emitTabsChanged()
        } else {
            this.app.wrapAndAddTab(child)
        }
    }
}
