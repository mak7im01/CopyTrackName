import { defineAddon } from '@pulsesync/addon-sdk'

import addonConfig from '../addon.config.mjs'
import { settings } from './settings'

// ── Типы ───────────────────────────────────────────────────────────────────────

type Settings = ReturnType<typeof settings.store>

// ── Константы ──────────────────────────────────────────────────────────────────

const STYLE_ID = 'ctn-animations-style'
// Класс совпадает с оригиналом — CoverDownloader ищет именно .copy-track-icon
const ICON_CLASS = 'copy-track-icon'

const ANIMATION_CSS = `
@keyframes ctn-slideIn {
    from { transform: translateX(400px); opacity: 0; }
    to   { transform: translateX(0);     opacity: 1; }
}
@keyframes ctn-slideOut {
    from { transform: translateX(0);     opacity: 1; }
    to   { transform: translateX(400px); opacity: 0; }
}
.copy-track-icon {
    background: transparent;
    border: none;
    cursor: pointer;
    padding: 4px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: opacity 0.2s, color 0.2s;
    margin-left: 8px;
    vertical-align: middle;
    position: relative;
    z-index: 1;
    color: var(--ym-controls-color-primary-text-enabled_variant, #ffffff);
}
.copy-track-icon:hover {
    opacity: 1 !important;
}
`

// ── Вспомогательные функции ────────────────────────────────────────────────────

function setStyle(id: string, css: string): void {
    let el = document.getElementById(id) as HTMLStyleElement | null
    if (!el) {
        el = document.createElement('style')
        el.id = id
        document.head.appendChild(el)
    }
    el.textContent = css
}

function removeStyle(id: string): void {
    document.getElementById(id)?.remove()
}

// ── DOM-хелперы ────────────────────────────────────────────────────────────────

function getModal(): Element | null {
    return document.querySelector('div[data-test-id="FULLSCREEN_PLAYER_MODAL"]')
}

function isInsidePlayerContext(metaContainer: Element): boolean {
    const navbar = document.querySelector('.PlayerBarDesktopWithBackgroundProgressBar_player__ASKKs')
    if (navbar && navbar.contains(metaContainer)) return true
    const fullscreen = getModal()
    if (fullscreen && fullscreen.contains(metaContainer)) return true
    return false
}

function getTitleColor(metaContainer: Element): string | null {
    if (!isInsidePlayerContext(metaContainer)) return null
    const titleSpan = metaContainer.querySelector<HTMLElement>(
        '[data-test-id="TRACK_TITLE"] .Meta_title__GGBnH',
    )
    if (!titleSpan) return null
    const color = getComputedStyle(titleSpan).color
    return color && color !== 'rgba(0, 0, 0, 0)' ? color : null
}

// ── Toast ──────────────────────────────────────────────────────────────────────

function showToast(message: string, success = true, s: Settings): void {
    if (!s.showNotification) return
    const el = document.createElement('div')
    el.textContent = message
    el.style.cssText = `
        position: fixed; bottom: 20px; right: 20px;
        background: ${success ? '#4CAF50' : '#f44336'};
        color: white; padding: 12px 24px; border-radius: 4px;
        z-index: 10000; font-size: 14px;
        box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        animation: ctn-slideIn 0.3s ease-out;
    `
    document.body.appendChild(el)
    setTimeout(() => {
        el.style.animation = 'ctn-slideOut 0.3s ease-out'
        setTimeout(() => el.remove(), 300)
    }, 2000)
}

// ── Буфер обмена ──────────────────────────────────────────────────────────────

async function copyToClipboard(text: string): Promise<boolean> {
    try {
        await navigator.clipboard.writeText(text)
        return true
    } catch (err) {
        console.error('[CopyTrackName] copyToClipboard:', err)
        return false
    }
}

// ── Информация о треке ────────────────────────────────────────────────────────

function extractTrackInfo(metaContainer: Element, s: Settings): string | null {
    const titleEl = metaContainer.querySelector<HTMLElement>(
        '[data-test-id="TRACK_TITLE"] .Meta_title__GGBnH',
    )
    const artistEl = metaContainer.querySelector<HTMLElement>(
        '[data-test-id="SEPARATED_ARTIST_TITLE"] .Meta_artistCaption__JESZi',
    )

    if (!titleEl || !artistEl) return null

    const title = titleEl.textContent?.trim() ?? ''
    const artist = artistEl.textContent?.trim() ?? ''

    if (s.enableCustomFormat) {
        const fmt = s.customFormatText || '{artist} - {title}'
        return fmt.replace('{artist}', artist).replace('{title}', title)
    }

    switch (s.copyFormat) {
        case 1: return `${artist} - ${title}`
        case 2: return `${title} - ${artist}`
        case 3: return artist
        case 4: return title
        default: return `${artist} - ${title}`
    }
}

// ── Позиция иконки ────────────────────────────────────────────────────────────

function resolveIconPosition(s: Settings): number {
    return s.iconPosition ?? 1
}

// ── Создание иконки ───────────────────────────────────────────────────────────

function createCopyIcon(metaContainer: Element, s: Settings, position: number): HTMLButtonElement {
    const size = s.iconSize || 16
    const opacity = (s.iconOpacity || 70) / 100
    const color = s.iconColor
        ? (s.customColor || '#ffffff')
        : (getTitleColor(metaContainer) ?? 'var(--ym-controls-color-primary-text-enabled_variant, #ffffff)')

    const btn = document.createElement('button')
    btn.className = ICON_CLASS
    btn.title = 'Копировать название трека'
    btn.innerHTML = `
        <svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M16 1H4C2.9 1 2 1.9 2 3V17H4V3H16V1ZM19 5H8C6.9 5 6 5.9 6 7V21C6 22.1 6.9 23 8 23H19C20.1 23 21 22.1 21 21V7C21 5.9 20.1 5 19 5ZM19 21H8V7H19V21Z" fill="currentColor"/>
        </svg>
    `
    btn.style.cssText = `
        background: transparent; border: none; cursor: pointer;
        padding: 4px; display: inline-flex; align-items: center;
        justify-content: center; opacity: ${opacity};
        transition: opacity 0.2s, color 0.2s;
        vertical-align: middle; position: relative; z-index: 1;
        color: ${color};
    `
    if (position === 2) {
        btn.style.marginLeft = '0'
        btn.style.marginRight = '8px'
    } else {
        btn.style.marginLeft = '8px'
    }

    btn.addEventListener('mouseenter', () => { btn.style.opacity = '1' })
    btn.addEventListener('mouseleave', () => { btn.style.opacity = String(opacity) })
    return btn
}

// ── Основной аддон ─────────────────────────────────────────────────────────────

export default defineAddon({
    id: addonConfig.id,
    name: addonConfig.name,
    settings,

    start(api) {
        let destroyed = false
        let s = settings.store

        setStyle(STYLE_ID, ANIMATION_CSS)

        // Точная копия addCopyIconToMeta из оригинала
        function addIconToMeta(metaContainer: Element, forceUpdate = false): void {
            const titleContainer = metaContainer.querySelector<HTMLElement>('.Meta_titleContainer__gDuXr')
            if (!titleContainer) return

            const existingIcon = titleContainer.querySelector<HTMLElement>(`.${ICON_CLASS}`)

            if (!s.enableCopyIcon) {
                existingIcon?.remove()
                return
            }

            const position = resolveIconPosition(s)

            if (existingIcon && !forceUpdate) {
                const nodes = Array.from(titleContainer.childNodes)
                const idx = nodes.indexOf(existingIcon)
                const titleLink =
                    titleContainer.querySelector('[data-test-id="TRACK_TITLE"]')?.closest('div, span') ??
                    titleContainer.firstElementChild
                const titleIdx = titleLink ? nodes.indexOf(titleLink as ChildNode) : -1

                const positionCorrect =
                    position === 2
                        ? idx === 0 || (titleIdx !== -1 && idx < titleIdx)
                        : idx > (titleIdx !== -1 ? titleIdx : -1)

                if (positionCorrect) return
                existingIcon.remove()
            } else if (existingIcon && forceUpdate) {
                existingIcon.remove()
            }

            const icon = createCopyIcon(metaContainer, s, position)

            icon.addEventListener('click', async (e) => {
                e.preventDefault()
                e.stopPropagation()
                const trackInfo = extractTrackInfo(metaContainer, s)
                if (trackInfo) {
                    const success = await copyToClipboard(trackInfo)
                    showToast(
                        success ? 'Скопировано: ' + trackInfo : 'Ошибка копирования',
                        success,
                        s,
                    )
                } else {
                    showToast('Не удалось получить информацию о треке', false, s)
                }
            })

            if (position === 2) {
                titleContainer.insertBefore(icon, titleContainer.firstChild)
            } else {
                titleContainer.appendChild(icon)
            }
        }

        function processAllMeta(forceUpdate = false): void {
            document.querySelectorAll('.Meta_root__R8n1h').forEach(el => addIconToMeta(el, forceUpdate))
        }

        // ── Обновление существующих иконок ────────────────────────────────────

        function updateIconColors(): void {
            document.querySelectorAll<HTMLElement>(`.${ICON_CLASS}`).forEach(icon => {
                const metaContainer = icon.closest('.Meta_root__R8n1h')
                const color = s.iconColor
                    ? (s.customColor || '#ffffff')
                    : (metaContainer ? getTitleColor(metaContainer) : null) ??
                      'var(--ym-controls-color-primary-text-enabled_variant, #ffffff)'
                icon.style.color = color
            })
        }

        function updateIconSizes(): void {
            const size = s.iconSize || 16
            document.querySelectorAll(`.${ICON_CLASS} svg`).forEach(svg => {
                svg.setAttribute('width', String(size))
                svg.setAttribute('height', String(size))
            })
        }

        function updateIconOpacity(): void {
            const opacity = (s.iconOpacity || 70) / 100
            document.querySelectorAll<HTMLElement>(`.${ICON_CLASS}`).forEach(icon => {
                icon.style.opacity = String(opacity)
            })
        }

        // ── Реакция на смену настроек ─────────────────────────────────────────

        function onSettingsChanged(prev: Settings): void {
            const colorChanged =
                prev.iconColor !== s.iconColor || prev.customColor !== s.customColor
            const sizeChanged    = prev.iconSize    !== s.iconSize
            const opacityChanged = prev.iconOpacity !== s.iconOpacity
            const enableChanged  = prev.enableCopyIcon !== s.enableCopyIcon
            const positionChanged = prev.iconPosition !== s.iconPosition

            if (colorChanged)   updateIconColors()
            if (sizeChanged)    updateIconSizes()
            if (opacityChanged) updateIconOpacity()
            if (enableChanged || positionChanged) processAllMeta(true)
        }

        // ── MutationObserver — точно как в оригинале, без guard ───────────────

        const observer = new MutationObserver(() => {
            if (destroyed) return
            processAllMeta()
        })

        observer.observe(document.body, { childList: true, subtree: true })

        // ── Периодическое обновление цвета — точно как в оригинале ───────────

        const intervalId = setInterval(() => {
            if (destroyed) return
            if (!s.iconColor) updateIconColors()
        }, 1000)

        // ── Подписка на настройки ─────────────────────────────────────────────

        const unsubSettings = api.settings?.onChange(() => {
            if (destroyed) return
            const prev = s
            s = settings.store
            onSettingsChanged(prev)
            processAllMeta()
        })

        // ── Первичный запуск ──────────────────────────────────────────────────

        processAllMeta()

        // ── Деструктор ────────────────────────────────────────────────────────

        return () => {
            destroyed = true
            observer.disconnect()
            clearInterval(intervalId)
            unsubSettings?.()
            document.querySelectorAll(`.${ICON_CLASS}`).forEach(el => el.remove())
            removeStyle(STYLE_ID)
        }
    },
})
