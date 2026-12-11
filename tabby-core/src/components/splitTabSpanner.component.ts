/* eslint-disable @typescript-eslint/explicit-module-boundary-types */
import { Component, Input, HostBinding, ElementRef, Output, EventEmitter, NgZone, OnDestroy, AfterViewInit, OnChanges } from '@angular/core'
import { SelfPositioningComponent } from './selfPositioning.component'
import { SplitContainer } from './splitTab.component'

/** @hidden */
@Component({
    selector: 'split-tab-spanner',
    template: '',
    styleUrls: ['./splitTabSpanner.component.scss'],
})
export class SplitTabSpannerComponent extends SelfPositioningComponent implements AfterViewInit, OnChanges, OnDestroy {
    @Input() container: SplitContainer
    @Input() index: number
    @Output() resizing = new EventEmitter<boolean>()
    @Output() liveResize = new EventEmitter<void>()
    @Output() change = new EventEmitter<void>()
    @HostBinding('class.active') isActive = false
    @HostBinding('class.h') isHorizontal = false
    @HostBinding('class.v') isVertical = true

    private activeDragCleanup: (() => void) | null = null
    private dblClickHandler?: () => void
    private mouseDownHandler?: (e: MouseEvent) => void

    // eslint-disable-next-line @typescript-eslint/no-useless-constructor
    constructor (element: ElementRef, private ngZone: NgZone) {
        super(element)
    }

    ngAfterViewInit () {
        this.updatePosition()

        const el = this.element.nativeElement as HTMLElement
        this.dblClickHandler = () => {
            this.ngZone.run(() => this.reset())
        }

        this.mouseDownHandler = (e: MouseEvent) => {
            if (e.button !== 0) {
                return
            }
            e.preventDefault()
            e.stopPropagation()

            const parentEl = el.parentElement
            if (!parentEl) {
                return
            }

            this.activeDragCleanup?.()

            this.isActive = true
            el.classList.add('active')
            this.resizing.emit(true)
            document.body.classList.add('resizing', 'spanner-resizing')

            const overlay = document.createElement('div')
            overlay.style.position = 'fixed'
            overlay.style.inset = '0'
            overlay.style.zIndex = '99999'
            overlay.style.background = 'transparent'
            overlay.style.cursor = this.isVertical ? 'ns-resize' : 'ew-resize'
            document.body.appendChild(overlay)

            const start = this.isVertical ? e.pageY : e.pageX
            const containerSizePct = this.isVertical ? (this.container.h || 100) : (this.container.w || 100)
            const totalPixels = (this.isVertical ? parentEl.clientHeight : parentEl.clientWidth) * (containerSizePct / 100)
            const initialPrev = this.container.ratios[this.index - 1]
            const initialCurr = this.container.ratios[this.index]
            const minRatio = Math.min(0.08, initialPrev * 0.5, initialCurr * 0.5)
            const minDiff = -(initialPrev - minRatio)
            const maxDiff = initialCurr - minRatio
            let latestPos = start
            let rafId: number | null = null
            let finished = false
            const removeListeners: (() => void)[] = []

            const applyDelta = (clientPos: number) => {
                if (!totalPixels) {
                    return
                }
                let diff = (clientPos - start) / totalPixels
                diff = Math.max(minDiff, Math.min(maxDiff, diff))

                this.container.ratios[this.index - 1] = initialPrev + diff
                this.container.ratios[this.index] = initialCurr - diff
                this.liveResize.emit()
            }

            const scheduleFrame = () => {
                if (rafId !== null) {
                    return
                }
                rafId = requestAnimationFrame(() => {
                    rafId = null
                    applyDelta(latestPos)
                })
            }

            const cleanup = () => {
                if (finished) {
                    return
                }
                finished = true
                if (rafId !== null) {
                    cancelAnimationFrame(rafId)
                    rafId = null
                }
                this.activeDragCleanup = null
                for (const remove of removeListeners) {
                    remove()
                }
                overlay.remove()
                this.isActive = false
                el.classList.remove('active')
                document.body.classList.remove('resizing', 'spanner-resizing')
            }

            const finishDrag = (finalPos: number) => {
                if (finished) {
                    return
                }
                applyDelta(finalPos)
                cleanup()
                this.ngZone.run(() => {
                    this.resizing.emit(false)
                    this.change.emit()
                })
                window.dispatchEvent(new CustomEvent('tabby-spanner-resize-end'))
            }

            const dragHandler = (dragEvent: MouseEvent) => {
                if ((dragEvent.buttons & 1) === 0) {
                    finishDrag(this.isVertical ? dragEvent.pageY : dragEvent.pageX)
                    return
                }
                latestPos = this.isVertical ? dragEvent.pageY : dragEvent.pageX
                scheduleFrame()
            }

            const offHandler = (upEvent: MouseEvent) => {
                finishDrag(this.isVertical ? upEvent.pageY : upEvent.pageX)
            }

            const blurHandler = () => {
                finishDrag(latestPos)
            }

            this.activeDragCleanup = cleanup
            window.addEventListener('mousemove', dragHandler)
            window.addEventListener('mouseup', offHandler)
            window.addEventListener('blur', blurHandler)
            removeListeners.push(
                () => window.removeEventListener('mousemove', dragHandler),
                () => window.removeEventListener('mouseup', offHandler),
                () => window.removeEventListener('blur', blurHandler),
            )
        }

        this.ngZone.runOutsideAngular(() => {
            el.addEventListener('dblclick', this.dblClickHandler!)
            el.addEventListener('mousedown', this.mouseDownHandler!)
        })
    }

    ngOnChanges () {
        this.updatePosition()
    }

    ngOnDestroy () {
        this.activeDragCleanup?.()
        const el = this.element.nativeElement as HTMLElement
        if (this.dblClickHandler) {
            el.removeEventListener('dblclick', this.dblClickHandler)
        }
        if (this.mouseDownHandler) {
            el.removeEventListener('mousedown', this.mouseDownHandler)
        }
        super.ngOnDestroy()
    }

    updatePosition (): void {
        this.isHorizontal = this.container.orientation === 'h'
        this.isVertical = this.container.orientation === 'v'

        const el = this.element.nativeElement as HTMLElement
        el.classList.toggle('h', this.isHorizontal)
        el.classList.toggle('v', this.isVertical)

        if (this.isVertical) {
            this.setDimensions(
                this.container.x,
                this.container.y + this.container.h * this.container.getOffsetRatio(this.index),
                this.container.w,
                0,
            )
        } else {
            this.setDimensions(
                this.container.x + this.container.w * this.container.getOffsetRatio(this.index),
                this.container.y,
                0,
                this.container.h,
            )
        }

        el.style.left = this.cssLeft
        el.style.top = this.cssTop
        el.style.width = this.cssWidth ?? ''
        el.style.height = this.cssHeight ?? ''
    }

    reset () {
        const ratio = (this.container.ratios[this.index - 1] + this.container.ratios[this.index]) / 2
        this.container.ratios[this.index - 1] = ratio
        this.container.ratios[this.index] = ratio
        this.change.emit()
    }
}
