/* eslint-disable @typescript-eslint/explicit-module-boundary-types */
import { Component, Input, HostBinding, ElementRef, Optional, Inject, ViewChild } from '@angular/core'
import { HotkeysService } from '../services/hotkeys.service'
import { AppService } from '../services/app.service'
import { PlatformService } from '../api/platform'
import { TabContextMenuItemProvider } from '../api/tabContextMenuProvider'
import { MenuItemOptions } from '../api/menu'
import { BaseTabComponent } from './baseTab.component'
import { SplitPaneGeometry, SplitTabComponent } from './splitTab.component'
import { SelfPositioningComponent } from './selfPositioning.component'

/** @hidden */
@Component({
    selector: 'split-tab-pane-label',
    template: `
    <div
        *ngIf='parent.shouldShowPaneHeaders && !isMinimized'
        class='pane-header'
        [class.focused]='isFocused'
        (mousedown)='onHeaderMouseDown($event)'
        (contextmenu)='onContextMenu($event)'
    >
        <div
            class='pane-drag-area'
            cdkDrag
            [cdkDragDisabled]='editingTitle'
            [cdkDragData]='tab'
            (cdkDragStarted)='onTabDragStart(tab)'
            (cdkDragEnded)='onTabDragEnd()'
        >
            <i class='fas fa-grip-vertical pane-grip'></i>
            <svg class='pane-hacker-icon' viewBox='0 0 24 24' fill='none' xmlns='http://www.w3.org/2000/svg'>
                <path d='M8.1 12.6C6.9 12.0 6.5 11.1 6.7 9.9C7.2 7.1 8.9 4.2 12 4.2C15.1 4.2 16.8 7.1 17.3 9.9C17.5 11.1 17.1 12.0 15.9 12.6' stroke='currentColor' stroke-width='1.65' stroke-linecap='round' stroke-linejoin='round'/>
                <path d='M7.2 10.2Q12 8.2 16.8 10.2' stroke='currentColor' stroke-width='1.55' stroke-linecap='round'/>
                <path d='M9.4 10.1C9.5 12.5 10.6 13.9 12 13.9C13.4 13.9 14.5 12.5 14.6 10.1' stroke='currentColor' stroke-width='1.55' stroke-linecap='round'/>
                <path d='M8.1 12.6L10.1 14.6M15.9 12.6L13.9 14.6' stroke='currentColor' stroke-width='1.55' stroke-linecap='round'/>
                <path d='M8.1 12.6C5.6 13.6 4.4 16.3 4.4 18.6C4.4 19.6 5.2 20.3 6.3 20.5M15.9 12.6C18.4 13.6 19.6 16.3 19.6 18.6C19.6 19.6 18.8 20.3 17.7 20.5' stroke='currentColor' stroke-width='1.65' stroke-linecap='round' stroke-linejoin='round'/>
                <path d='M7.5 19.4L7.1 15.7Q7.1 14.7 8.1 14.7H15.9Q16.9 14.7 16.9 15.7L16.5 19.4' stroke='currentColor' stroke-width='1.65' stroke-linejoin='round'/>
                <circle cx='12' cy='17.05' r='1.15' stroke='currentColor' stroke-width='1.55'/>
                <path d='M6.6 19.4H17.4V20.7H6.6Z' stroke='currentColor' stroke-width='1.5' stroke-linejoin='round'/>
                <path d='M3.2 20.9H20.8' stroke='currentColor' stroke-width='1.65' stroke-linecap='round'/>
            </svg>

            <span
                *ngIf='!editingTitle'
                class='pane-title'
                (dblclick)='startInlineRename($event)'
                [title]='tab.customTitle || tab.title'
            >{{tab.customTitle || tab.title || 'Terminal'}}</span>

            <input
                *ngIf='editingTitle'
                #titleInput
                class='pane-title-input'
                type='text'
                [value]='inlineTitleValue'
                (input)='inlineTitleValue = $any($event.target).value'
                (keydown.enter)='commitInlineRename($event)'
                (keydown.escape)='cancelInlineRename($event)'
                (blur)='commitInlineRename($event)'
                (mousedown)='$event.stopPropagation()'
            >

            <span *ngIf='isFocused' class='pane-focus-dot'></span>
        </div>

        <div class='pane-actions' (mousedown)='$event.stopPropagation()'>
            <button
                type='button'
                class='pane-btn'
                title='Renomear painel'
                (click)='startInlineRename($event)'
            >
                <i class='fas fa-pen'></i>
            </button>
            <button
                type='button'
                class='pane-btn'
                title='Adicionar / dividir à direita'
                (click)='splitRight($event)'
            >
                <i class='fas fa-columns'></i>
            </button>
            <button
                type='button'
                class='pane-btn'
                title='Dividir abaixo'
                (click)='splitDown($event)'
            >
                <i class='fas fa-plus'></i>
            </button>
            <button
                *ngIf='parent.getAllTabs().length > 1'
                type='button'
                class='pane-btn'
                [title]='isMaximized ? "Restaurar painel" : "Maximizar painel"'
                (click)='toggleMaximize($event)'
            >
                <i class='fas' [class.fa-expand]='!isMaximized' [class.fa-compress]='isMaximized'></i>
            </button>
            <button
                type='button'
                class='pane-btn'
                title='Mover para nova janela'
                (click)='moveToNewWindow($event)'
            >
                <i class='fas fa-external-link-alt'></i>
            </button>
            <button
                type='button'
                class='pane-btn pane-btn-close'
                title='Fechar painel'
                (click)='closePane($event)'
            >
                <i class='fas fa-times'></i>
            </button>
        </div>
    </div>

    <div class='rearrange-overlay'>
        <div
            class='rearrange-label'
            cdkDrag
            [cdkDragData]='tab'
            (cdkDragStarted)='onTabDragStart(tab)'
            (cdkDragEnded)='onTabDragEnd()'
        >
            <i class="fa fa-window-maximize me-3"></i>
            <label>{{tab.displayTitle}}</label>
        </div>
    </div>
    `,
    styleUrls: ['./splitTabPaneLabel.component.scss'],
})
export class SplitTabPaneLabelComponent extends SelfPositioningComponent {
    @Input() tab: BaseTabComponent
    @Input() parent: SplitTabComponent
    @Input() geometry: SplitPaneGeometry|null
    @ViewChild('titleInput') titleInput?: ElementRef<HTMLInputElement>
    @HostBinding('class.active') isActive = false
    @HostBinding('class.positioned') isPositioned = false
    @HostBinding('class.minimized') get isMinimized (): boolean {
        return !!this.parent.getMaximizedTab() && this.parent.getMaximizedTab() !== this.tab
    }

    editingTitle = false
    inlineTitleValue = ''

    get isFocused (): boolean {
        return this.parent.getFocusedTab() === this.tab
    }

    get isMaximized (): boolean {
        return this.parent.getMaximizedTab() === this.tab
    }

    // eslint-disable-next-line @typescript-eslint/no-useless-constructor
    constructor (
        element: ElementRef,
        hotkeys: HotkeysService,
        private app: AppService,
        private platform: PlatformService,
        @Optional() @Inject(TabContextMenuItemProvider) private contextMenuProviders?: TabContextMenuItemProvider[],
    ) {
        super(element)
        this.contextMenuProviders?.sort((a, b) => a.weight - b.weight)
        this.subscribeUntilDestroyed(hotkeys.hotkey$, hk => {
            if (hk === 'rearrange-panes' && this.parent.hasFocus) {
                this.isActive = true
                this.layout()
            }
        })
        this.subscribeUntilDestroyed(hotkeys.hotkeyOff$, hk => {
            if (hk === 'rearrange-panes') {
                this.isActive = false
            }
        })
    }

    ngOnChanges () {
        this.layout()
    }

    onHeaderMouseDown (event: MouseEvent): void {
        if (event.button === 0) {
            this.parent.focus(this.tab)
        }
    }

    startInlineRename (event: Event): void {
        event.stopPropagation()
        event.preventDefault()
        this.editingTitle = true
        this.inlineTitleValue = this.tab.customTitle || this.tab.title || ''
        setTimeout(() => {
            const input = this.titleInput?.nativeElement
            if (input) {
                input.focus()
                input.select()
            }
        }, 10)
    }

    async commitInlineRename (event: Event): Promise<void> {
        event.stopPropagation()
        if (!this.editingTitle) {
            return
        }
        this.editingTitle = false
        const trimmed = this.inlineTitleValue.trim()
        if (!trimmed) {
            this.tab.setCustomTitle('')
            const defaultTitle = await this.tab.getDefaultTitle()
            if (defaultTitle) {
                this.tab.setTitle(defaultTitle)
            }
        } else {
            this.tab.setCustomTitle(trimmed)
        }
        this.app.emitTabsChanged()
    }

    cancelInlineRename (event: Event): void {
        event.stopPropagation()
        this.editingTitle = false
    }

    splitRight (event: Event): void {
        event.stopPropagation()
        this.parent.splitTab(this.tab, 'r')
    }

    splitDown (event: Event): void {
        event.stopPropagation()
        this.parent.splitTab(this.tab, 'b')
    }

    toggleMaximize (event: Event): void {
        event.stopPropagation()
        if (this.isMaximized) {
            this.parent.maximize(null)
        } else {
            this.parent.maximize(this.tab)
        }
    }

    moveToNewWindow (event: Event): void {
        event.stopPropagation()
        this.app.moveTabToNewWindow(this.tab)
    }

    async closePane (event: Event): Promise<void> {
        event.stopPropagation()
        if (await this.tab.canClose()) {
            this.tab.destroy()
        }
    }

    async onContextMenu (event: MouseEvent): Promise<void> {
        event.preventDefault()
        event.stopPropagation()
        if (!this.contextMenuProviders?.length) {
            return
        }
        let items: MenuItemOptions[] = []
        for (const section of await Promise.all(this.contextMenuProviders.map(x => x.getItems(this.tab, false)))) {
            if (section.length) {
                items.push({ type: 'separator' })
                items = items.concat(section)
            }
        }
        if (items.length) {
            this.platform.popupContextMenu(items.slice(1), event)
        }
    }

    onTabDragStart (tab: BaseTabComponent): void {
        this.app.emitTabDragStarted(tab)
    }

    onTabDragEnd (): void {
        setTimeout(() => {
            this.app.emitTabDragEnded()
            this.app.emitTabsChanged()
        })
    }

    applyGeometry (geometry: SplitPaneGeometry): void {
        this.geometry = geometry
        this.layout()
    }

    layout () {
        if (!this.geometry) {
            this.isPositioned = false
            return
        }

        const el: HTMLElement = this.element.nativeElement
        el.style.left = `calc(${this.geometry.x}% + 1px)`
        el.style.top = `calc(${this.geometry.y}% + 1px)`
        el.style.width = `calc(${this.geometry.w}% - 2px)`
        el.style.height = `calc(${this.geometry.h}% - 2px)`
        this.isPositioned = true
    }
}
