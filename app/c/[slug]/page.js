import { db } from '../../../lib/db';
import Form from './Form';
export const dynamic = 'force-dynamic';

export default async function Collect({ params }) {
  const { data: c } = await db().from('campaigns').select('*').eq('slug', params.slug).maybeSingle();
  if (!c) return <main><h1>Page not found</h1><p className="mute">Check the link you were sent.</p></main>;
  return (
    <main>
      <p className="mute">{c.business_name}</p>
      <h1>{c.title}</h1>
      <p>{c.intro}</p>
      <Form slug={c.slug} questions={c.questions || []} thanks={c.thank_you} />
    </main>
  );
}
