import { Download } from 'lucide-react';
import { resumeFilename, resumePath } from '../../data/portfolio';

export function DownloadCV({ primary = false }: { primary?: boolean }) {
    return (
        <a
            className={primary ? 'primary-button' : 'secondary-button'}
            href={resumePath}
            download={resumeFilename}
            type="application/pdf"
        >
            Download CV <Download aria-hidden="true" />
        </a>
    );
}
