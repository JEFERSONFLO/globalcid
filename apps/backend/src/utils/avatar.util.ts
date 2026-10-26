import { createCanvas } from '@napi-rs/canvas';

export function getRandomColor(): string {
    const colors = [
        '#FF5733',
        '#33C1FF',
        '#9B59B6',
        '#2ECC71',
        '#F1C40F',
        '#E67E22',
        '#1ABC9C',
        '#E74C3C',
    ];
    return colors[Math.floor(Math.random() * colors.length)];
}

export function getInitials(first: string, last: string): string {
    return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase();
}

export interface GenerateAvatarOptions {
    firstName: string;
    lastName: string;
    size?: number; // opcional, default 200px
    fontSize?: number; // opcional, default 90px
}

export function generateAvatar({
    firstName,
    lastName,
    size = 200,
    fontSize = 90,
}: GenerateAvatarOptions): Buffer {
    const initials = getInitials(firstName, lastName);
    const color = getRandomColor();

    const canvas = createCanvas(size, size);
    const ctx = canvas.getContext('2d');

    // Fondo
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, size, size);

    // Texto
    ctx.fillStyle = '#fff';
    ctx.font = `${fontSize}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(initials, size / 2, size / 2 + fontSize * 0.05);

    return canvas.toBuffer('image/png');
}
