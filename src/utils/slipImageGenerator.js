import html2canvas from 'html2canvas';

/**
 * Captures each 20-item slip DOM container at 2x resolution via html2canvas
 * and returns an array of crisp PNG File objects (Sawai-Order-Slip-1.png, ...).
 */
export async function generateOrderSlipPngFiles({ pageElements }) {
  const validElements = (pageElements || []).filter(Boolean);
  if (validElements.length === 0) {
    throw new Error('No slip elements available to capture');
  }

  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Ignore font readiness check failure
    }
  }

  const imageFiles = [];

  for (let i = 0; i < validElements.length; i++) {
    const el = validElements[i];

    const canvas = await html2canvas(el, {
      scale: 2,
      backgroundColor: '#ffffff',
      useCORS: true,
      logging: false,
      onclone: (clonedDoc) => {
        // Strip Tailwind v4 stylesheets (which contain oklch() colors) inside the clone
        const sheets = clonedDoc.querySelectorAll('style, link[rel="stylesheet"]');
        sheets.forEach((node) => {
          const href = node.getAttribute('href') || '';
          if (!href.includes('fonts.googleapis.com')) {
            node.remove();
          }
        });
        clonedDoc.documentElement.style.backgroundColor = '#ffffff';
        clonedDoc.body.style.backgroundColor = '#ffffff';
        clonedDoc.body.style.margin = '0';
      },
    });

    const blob = await new Promise((resolve, reject) => {
      canvas.toBlob((result) => {
        if (result) resolve(result);
        else reject(new Error('Failed to create PNG blob'));
      }, 'image/png');
    });

    const filename = `Sawai-Order-Slip-${i + 1}.png`;
    imageFiles.push(new File([blob], filename, { type: 'image/png' }));
  }

  return imageFiles;
}

export function downloadImageFiles(imageFiles) {
  imageFiles.forEach((file, index) => {
    window.setTimeout(() => {
      const objectUrl = URL.createObjectURL(file);
      const link = document.createElement('a');
      link.download = file.name;
      link.href = objectUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 4000);
    }, index * 150);
  });
}
