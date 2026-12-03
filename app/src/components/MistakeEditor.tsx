import { useRef, useState } from "react";
import type { Mistake } from "@/lib/types";
import { Field } from "./Field";

export function MistakeEditor({ rows, onChange, suggestions }: {
  rows: Mistake[];
  onChange: (rows: Mistake[]) => void;
  suggestions: string[];
}) {
  const nextId = useRef(rows.length);
  const [keys, setKeys] = useState(() => rows.map((_, i) => i));
  function update(i: number, key: keyof Mistake, value: string) {
    onChange(rows.map((row, index) => index === i ? { ...row, [key]: value } : row));
  }
  return <section className="panel">
    <div className="panel-title">Таймлайн ошибок</div>
    <datalist id="mistake-names">{suggestions.map(name => <option key={name} value={name} />)}</datalist>
    {rows.map((row, i) => <div className="mistake-edit" key={keys[i]}>
      <Field label="Таймкод"><input className="input" required pattern="[0-9]{1,3}:[0-5][0-9]"
        title="Минуты и секунды, например 08:35" placeholder="08:35" value={row.time} onChange={e => update(i,"time",e.target.value)} /></Field>
      <Field label="Название ошибки"><input className="input" list="mistake-names" required maxLength={100}
        placeholder="Например, пропустил стак" value={row.name} onChange={e => update(i,"name",e.target.value)} /></Field>
      <Field label="Комментарий" hint="по желанию"><input className="input" maxLength={2000}
        placeholder="Что стоило сделать иначе?" value={row.note} onChange={e => update(i,"note",e.target.value)} /></Field>
      <button type="button" className="btn btn-ghost" aria-label={"Удалить ошибку " + (i+1)} onClick={() => {
        onChange(rows.filter((_, n) => n !== i)); setKeys(keys.filter((_, n) => n !== i));
      }}>Удалить</button>
    </div>)}
    <button type="button" className="btn btn-expand" onClick={() => {
      onChange([...rows, { time: "", name: "", note: "" }]); setKeys([...keys, nextId.current++]);
    }}>+ Добавить ошибку</button>
  </section>;
}
