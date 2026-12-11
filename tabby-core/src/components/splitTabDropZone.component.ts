/* eslint-disable @typescript-eslint/explicit-module-boundary-types */
import { Component, Input, HostBinding, ElementRef, Output, EventEmitter } from '@angular/core'
import { AppService } from '../services/app.service'
import { BaseTabComponent } from './baseTab.component'
import { SelfPositioningComponent } from './selfPositioning.component'
import { SplitDropZoneInfo, SplitTabComponent } from './splitTab.component'

/** @hidden */
@Component({
    selector: 'split-tab-drop-zone',
    template: `
    <div
        class='drop-hitbox'
        cdkDropList
        (cdkDropListDropped)="tabDropped.emit($event.item.data); isHighlighted = false"
        (cdkDropListEntered)="isHighlighted = true"
        (cdkDropListExited)="isHighlighted = false"
        cdkAutoDropGroup='app-tabs'
    >
    </div>
    <div
        *ngIf='isHighlighted && previewStyle'
        class='drop-preview'
        [ngStyle]='previewStyle'
    >
        <div class='drop-preview-pill'>
            <i class='fas fa-terminal me-2'></i>
            <span>{{draggedTabTitle || 'Terminal'}}</span>
        </div>
    </div>
    `,
    styleUrls: ['./splitTabDropZone.component.scss'],
})
export class SplitTabDropZoneComponent extends SelfPositioningComponent {
    @Input() dropZone: SplitDropZoneInfo
    @Input() parent: SplitTabComponent
    @Output() tabDropped = new EventEmitter<BaseTabComponent>()
    @HostBinding('class.active') isActive = false
    @HostBinding('class.highlighted') isHighlighted = false
    draggedTabTitle = ''
    previewStyle: Record<string, string> | null = null

    // eslint-disable-next-line @typescript-eslint/no-useless-constructor
    constructor (
        element: ElementRef,
        app: AppService,
    ) {
        super(element)
        this.subscribeUntilDestroyed(app.tabDragActive$, tab => {
            this.isActive = !!tab && this.canActivateFor(tab)
            this.draggedTabTitle = tab ? (tab.customTitle || tab.title) : ''
            if (!tab) {
                this.isHighlighted = false
            }
            this.layout()
        })
    }

    canActivateFor (tab: BaseTabComponent): boolean {
        const allTabs = this.parent.getAllTabs()
        return !(
            tab === this.parent ||
            allTabs.length === 1 && allTabs.includes(tab) ||
            this.dropZone.type === 'relative' && tab === this.dropZone.relativeTo ||
            this.dropZone.type === 'absolute' && tab === this.dropZone.container.children[this.dropZone.position]
        )
    }

    ngOnChanges () {
        this.layout()
    }

    layout () {
        this.setDimensions(
            this.dropZone.x,
            this.dropZone.y,
            this.dropZone.w,
            this.dropZone.h,
        )
        const p = this.dropZone.preview
        if (p && this.dropZone.w > 0 && this.dropZone.h > 0) {
            this.previewStyle = {
                left: `calc(${((p.x - this.dropZone.x) / this.dropZone.w) * 100}% + 4px)`,
                top: `calc(${((p.y - this.dropZone.y) / this.dropZone.h) * 100}% + 4px)`,
                width: `calc(${(p.w / this.dropZone.w) * 100}% - 8px)`,
                height: `calc(${(p.h / this.dropZone.h) * 100}% - 8px)`,
            }
        } else {
            this.previewStyle = {
                left: '0%',
                top: '0%',
                width: '100%',
                height: '100%',
            }
        }
    }
}
