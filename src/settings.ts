import { defineAddonSettings, SettingType } from '@pulsesync/addon-sdk'

export const settings = defineAddonSettings([
    {
        title: 'Основные настройки',
        items: {
            enableCopyIcon: {
                type: SettingType.BOOLEAN,
                name: 'Показывать иконку копирования',
                description: 'Отображать иконку копирования рядом с названием трека',
                default: true,
            },
            copyFormat: {
                type: SettingType.SELECT,
                name: 'Формат копирования',
                description: 'Выберите формат для копирования информации о треке',
                default: 1,
                options: [
                    { value: 1, label: 'Исполнитель - Название' },
                    { value: 2, label: 'Название - Исполнитель' },
                    { value: 3, label: 'Только исполнитель' },
                    { value: 4, label: 'Только название' },
                ],
            },
            showNotification: {
                type: SettingType.BOOLEAN,
                name: 'Показывать уведомления',
                description: 'Отображать уведомление при успешном копировании',
                default: true,
            },
        },
    },
    {
        title: 'Внешний вид',
        items: {
            iconColor: {
                type: SettingType.BOOLEAN,
                name: 'Статический цвет',
                description: 'Использовать статический цвет вместо динамического',
                default: false,
            },
            customColor: {
                type: SettingType.STRING,
                name: 'Цвет иконки',
                description: 'Цвет иконки (работает только при включённом статическом цвете)',
                default: '#ffffff',
            },
            iconSize: {
                type: SettingType.NUMBER,
                name: 'Размер иконки',
                description: 'Размер иконки копирования в пикселях',
                default: 16,
                min: 12,
                max: 24,
                step: 2,
            },
            iconOpacity: {
                type: SettingType.NUMBER,
                name: 'Прозрачность иконки',
                description: 'Прозрачность иконки в неактивном состоянии (5–100%)',
                default: 70,
                min: 5,
                max: 100,
                step: 5,
            },
            iconPosition: {
                type: SettingType.SELECT,
                name: 'Позиция иконки',
                description: 'Где отображать иконку копирования относительно названия трека',
                default: 1,
                options: [
                    { value: 1, label: 'Справа от названия трека' },
                    { value: 2, label: 'Слева от названия трека' },
                ],
            },
        },
    },
    {
        title: 'Дополнительно',
        items: {
            enableCustomFormat: {
                type: SettingType.BOOLEAN,
                name: 'Использовать пользовательский формат',
                description: 'Включить использование пользовательского формата вместо стандартных',
                default: false,
            },
            customFormatText: {
                type: SettingType.STRING,
                name: 'Пользовательский формат',
                description: 'Используйте {artist} и {title} для создания своего формата',
                default: '{artist} - {title}',
            },
        },
    },
])
