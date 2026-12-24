// Renders the ```mermaid blocks of the guides in the browser.
import {useEffect, useId, useState, type ReactNode} from 'react';

const themeVariables = {
  fontFamily: 'inherit',
  fontSize: '14px',
  primaryColor: '#eef1fe',
  primaryBorderColor: '#c5cdf9',
  primaryTextColor: '#163a50',
  secondaryColor: '#f7f8fa',
  tertiaryColor: '#ffffff',
  lineColor: '#8a96a3',
  textColor: '#163a50',
  actorBkg: '#eef1fe',
  actorBorder: '#c5cdf9',
  actorTextColor: '#163a50',
  actorLineColor: '#c5cdf9',
  signalColor: '#4d6474',
  signalTextColor: '#163a50',
  labelBoxBkgColor: '#eef1fe',
  labelBoxBorderColor: '#c5cdf9',
  labelTextColor: '#163a50',
  noteBkgColor: '#fef9e7',
  noteBorderColor: '#f3e2a5',
  noteTextColor: '#163a50',
  activationBkgColor: '#eef1fe',
  activationBorderColor: '#c5cdf9',
};

export function Mermaid({chart}: {chart: string}): ReactNode {
  const id = `mermaid-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const [svg, setSvg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      const {default: mermaid} = await import('mermaid');
      mermaid.initialize({startOnLoad: false, theme: 'base', fontFamily: 'inherit', themeVariables});
      const result = await mermaid.render(id, chart);
      if (active) setSvg(result.svg);
    })().catch((e) => console.error('Mermaid diagram failed to render', e));
    return () => {
      active = false;
    };
  }, [chart, id]);

  if (svg === null) return <pre className="overflow-x-auto text-sm">{chart}</pre>;
  return <div className="my-6 flex justify-center" dangerouslySetInnerHTML={{__html: svg}} />;
}
