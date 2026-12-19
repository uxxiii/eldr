import ReactMarkdown from 'react-markdown';

/**
 * Renders blog Markdown with the site's typography.
 * Raw HTML is NOT rendered (react-markdown's safe default), so admin content can't inject scripts.
 */
export function Markdown({ children }: { children: string }) {
  return (
    <div className="space-y-5 text-lg leading-relaxed text-navy-900/90 [&_a]:font-semibold [&_a]:underline [&_a]:underline-offset-4 [&_blockquote]:border-l-4 [&_blockquote]:border-navy-900/30 [&_blockquote]:pl-4 [&_blockquote]:italic [&_h2]:mt-10 [&_h2]:text-3xl [&_h2]:font-bold [&_h2]:text-ink [&_h3]:mt-8 [&_h3]:text-2xl [&_h3]:font-bold [&_h3]:text-ink [&_img]:rounded-xl [&_li]:mt-1.5 [&_ol]:list-decimal [&_ol]:pl-6 [&_strong]:text-ink [&_ul]:list-disc [&_ul]:pl-6">
      <ReactMarkdown
        components={{
          a: ({ href, children }) => {
            const external = href?.startsWith('http');
            return (
              <a href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                {children}
              </a>
            );
          },
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
