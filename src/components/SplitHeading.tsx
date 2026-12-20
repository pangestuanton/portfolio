import { Fragment } from 'react';
import type { CSSProperties } from 'react';

interface SplitHeadingProps {
    as: 'h1' | 'h2';
    text: string;
    id?: string;
    className?: string;
    style?: CSSProperties;
}

/**
 * Splits a plain heading into word spans so words can rise in sequence while
 * the heading's accessible name stays intact via aria-label.
 */
export function SplitHeading({ as: Tag, text, id, className, style }: SplitHeadingProps) {
    const words = text.trim().split(/\s+/);
    return (
        <Tag id={id} className={className} style={style} aria-label={text} data-text-split="">
            {words.map((word, index) => (
                <Fragment key={`${word}-${index}`}>
                    <span
                        className="text-word"
                        aria-hidden="true"
                        style={{ '--word-delay': `${Math.min(index, 6) * 32}ms` } as CSSProperties}
                    >
                        {word}
                    </span>
                    {index < words.length - 1 ? ' ' : null}
                </Fragment>
            ))}
        </Tag>
    );
}
