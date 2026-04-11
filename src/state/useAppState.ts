import { useEffect, useMemo, useState } from 'react';
import { parseInput } from '@/parser';
import type { Family, StudyMode } from '@/parser/types';
import { examplePresets, defaultExample, type ExamplePreset } from '@/examples';

const stringify = (value: unknown) => JSON.stringify(value, null, 2);

const defaultSubmodeByFamily: Record<Family, string> = {
  closures: 'construct',
  composition: 'construct',
  structures: 'true-false'
};

export const useAppState = () => {
  const [jsonText, setJsonText] = useState<string>(stringify(defaultExample.data));
  const [activeFamily, setActiveFamily] = useState<Family>(defaultExample.data.family);
  const [activeSubmode, setActiveSubmode] = useState<string>(defaultExample.data.submode);
  const [studyMode, setStudyMode] = useState<StudyMode>('practice');

  const parseResult = useMemo(() => parseInput(jsonText), [jsonText]);


  const getFirstPreset = (family: Family, submode: string): ExamplePreset => {
    const list = examplePresets[family]?.[submode];
    const first = list?.[0];
    return first ?? defaultExample;
  };

  useEffect(() => {
    if (parseResult.ok) {
      setActiveFamily(parseResult.data.family);
      setActiveSubmode(parseResult.data.submode);
    }
  }, [parseResult.ok, parseResult.ok ? parseResult.data.family : null, parseResult.ok ? parseResult.data.submode : null]);

  const updateField = (patch: Record<string, unknown>) => {
    try {
      const current = JSON.parse(jsonText) as Record<string, unknown>;
      const next = { ...current, ...patch };
      setJsonText(stringify(next));
    } catch {
      // ignore when JSON is invalid
    }
  };

  const loadExample = (preset: ExamplePreset) => {
    setActiveFamily(preset.data.family);
    setActiveSubmode(preset.data.submode);
    setJsonText(stringify(preset.data));
  };

  const switchFamily = (family: Family) => {
    setActiveFamily(family);
    const submode = defaultSubmodeByFamily[family];
    setActiveSubmode(submode);
    const preset = getFirstPreset(family, submode);
    setJsonText(stringify(preset.data));
  };

  const switchSubmode = (submode: string) => {
    setActiveSubmode(submode);
    const preset = getFirstPreset(activeFamily, submode);
    setJsonText(stringify(preset.data));
  };

  return {
    jsonText,
    setJsonText,
    parseResult,
    activeFamily,
    activeSubmode,
    updateField,
    loadExample,
    switchFamily,
    switchSubmode,
    presets: examplePresets,
    studyMode,
    setStudyMode
  };
};
