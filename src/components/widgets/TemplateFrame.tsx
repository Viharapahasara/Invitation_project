/**
 * ============================================================================
 * WIDGET: SANDBOXED INVITATION PREVIEW FRAME
 * ============================================================================
 * Compiles any InvitationTemplate + details + images into an isolated iframe
 * (`srcDoc`) and lets users toggle between Desktop and Mobile preview widths.
 */

import { useMemo, useState } from 'react';
import { Monitor, Smartphone } from 'lucide-react';
import type { InvitationTemplate } from '../../types/invitation';
import { compileInvitationDocument } from '../../utils/templateRenderer';

interface TemplateFrameProps {
  template: InvitationTemplate;
  details?: Record<string, string>;
  images?: Record<string, string>;
  /** Fullscreen mode removes viewport switcher chrome for public guest links */
  fullscreen?: boolean;
}

export function TemplateFrame({
  template,
  details,
  images,
  fullscreen = false,
}: TemplateFrameProps) {
  const [viewportMode, setViewportMode] = useState<'desktop' | 'mobile'>('desktop');

  const compiledSrcDoc = useMemo(
    () => compileInvitationDocument(template, details, images),
    [template, details, images]
  );

  if (fullscreen) {
    return (
      <iframe
        title={template.title}
        srcDoc={compiledSrcDoc}
        sandbox="allow-scripts"
        className="h-full w-full border-0 bg-[#FAF7F2]"
      />
    );
  }

  return (
    <div className="border border-[var(--border-hairline)] bg-[#F2ECE1]">
      {/* Viewport Toolbar */}
      <div className="flex items-center justify-between border-b border-[var(--border-hairline)] bg-white px-4 py-2.5">
        <span className="text-xs font-medium text-[#6B635B]">Live Interactive Preview</span>
        <div className="flex items-center gap-1 rounded-md bg-[#F2ECE1] p-1">
          <button
            type="button"
            onClick={() => setViewportMode('desktop')}
            className={`flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              viewportMode === 'desktop'
                ? 'bg-white text-[#1C1917] shadow-sm'
                : 'text-[#6B635B] hover:text-[#1C1917]'
            }`}
          >
            <Monitor className="h-3.5 w-3.5" />
            Desktop
          </button>
          <button
            type="button"
            onClick={() => setViewportMode('mobile')}
            className={`flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              viewportMode === 'mobile'
                ? 'bg-white text-[#1C1917] shadow-sm'
                : 'text-[#6B635B] hover:text-[#1C1917]'
            }`}
          >
            <Smartphone className="h-3.5 w-3.5" />
            Mobile
          </button>
        </div>
      </div>

      {/* Sandboxed iframe container */}
      <div className="flex justify-center p-4">
        <iframe
          title={`${template.title} preview`}
          srcDoc={compiledSrcDoc}
          sandbox="allow-scripts"
          className={`h-[560px] border border-[var(--border-hairline)] bg-white transition-all duration-200 ${
            viewportMode === 'mobile' ? 'w-[375px]' : 'w-full'
          }`}
        />
      </div>
    </div>
  );
}
