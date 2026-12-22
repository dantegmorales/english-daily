import { useEffect } from 'react';
import { countsInWords } from '../lib/backup';
import { deleteUnreadable, downloadUnreadable, replaceUnreadable, useUnreadable, type Unreadable } from '../lib/storage';
import { ask, Icon, toast } from './ui';

function Details({ item }: { item: Unreadable }) {
  const { id, facts, waiting } = item;
  const kept = countsInWords(facts?.kept ?? {});
  const lost = countsInWords(facts?.lost ?? {}, true);
  // In English, like the other dates of the app, whatever the language of the browser.
  const when = Number.isFinite(Date.parse(id))
    ? new Date(id).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })
    : '';
  // What the app could use from the old data, when it knows.
  const result = [
    facts && (kept.length ? `It recovered: ${kept.join(', ')}.` : 'It could not recover your progress, so the app started from zero.'),
    lost.length > 0 && `It could not recover: ${lost.join(', ')}.`,
  ].filter(Boolean).join(' ');
  const download = (done: string) => toast(downloadUnreadable(id) ? done : 'This data is not in this browser any more.');

  if (waiting) {
    // The data is still the saved data here, so for a newer version it is not "old".
    const newer = waiting === 'newer';
    const data = newer ? 'the data' : 'the old data';
    return (
      <>
        <strong>{newer ? 'This data comes from a newer version of English Daily' : 'The app is not saving your progress now'}</strong>
        <p className="small">
          {newer
            ? 'This version of the app cannot read all the data saved in this browser.'
            : `The app could not read ${kept.length ? 'all the data' : 'the data'} saved in this browser, and it could not keep a copy of it. The browser storage may be full.`}
          {' '}To protect {newer ? 'this data' : 'the old data'}, the app saves nothing for now. {result}
        </p>
        <p className="small">
          {newer
            ? 'To keep everything, open the newer version of the app. Or download the data and continue with this version: it then saves only what it could recover.'
            : 'First download the old data and keep the file. Then you can continue: the app saves your progress again and replaces the old data in this browser.'}
        </p>
        <div className="row">
          <button className="btn sm" onClick={() => download(newer ? 'Data downloaded' : 'Old data downloaded')}>
            <Icon name="download" /> Download {data}
          </button>
          <button
            className="btn sm"
            disabled={!item.downloaded}
            onClick={async () => {
              if (!(await ask(`Continue? The app will replace ${data} in this browser. You keep the file that you downloaded.`))) return;
              toast(replaceUnreadable() ? 'Your progress is saved again' : 'Could not save. Check browser storage and try again.');
            }}
          >
            {newer ? 'Continue with this version' : 'Continue without the old data'}
          </button>
        </div>
      </>
    );
  }

  return (
    <>
      <strong>{facts && !kept.length ? 'The app could not read your saved data' : 'The app could not read all your saved data'}</strong>
      <p className="small">
        {when ? `On ${when}, the app` : 'The app'} found a problem in the data saved in this browser. {result}
      </p>
      <p className="small">
        A copy of the old data is kept in this browser. Download it and keep the file. Then you can delete the copy here.
        {facts?.newer && ' The old data comes from a newer version of English Daily. To use all of it, open the newer version and restore the downloaded file there.'}
      </p>
      <div className="row">
        <button className="btn sm" onClick={() => download('Copy downloaded')}>
          <Icon name="download" /> Download the copy
        </button>
        <button
          className="btn sm"
          onClick={async () => {
            if (!(await ask('Delete the copy of your old data? This cannot be undone.'))) return;
            toast(deleteUnreadable(id) ? 'Copy deleted' : 'Could not delete the copy. Try again.');
          }}
        >
          Delete the copy
        </button>
      </div>
    </>
  );
}

/**
 * Tells the learner that the app could not read saved data, and what happened to it.
 * It stays on every screen until the learner deletes the copy (or lets the app save again).
 * Settings shows the same text inside the Backup panel (inline).
 */
export function RecoveryNotice({ inline = false }: { inline?: boolean }) {
  const items = useUnreadable();
  const shown = !inline && items.length > 0;
  // A reload can put the page back where it was, with the new notice above the screen.
  // So the page goes to the top when the notice appears.
  useEffect(() => {
    if (shown) window.scrollTo({ top: 0 });
  }, [shown]);
  if (!items.length) return null;
  const list = items.map((item) => (
    <div key={`${item.waiting ?? 'copy'}:${item.id}`} className={inline ? 'inset stack' : 'stack'} style={{ gap: 'var(--space-2)' }}>
      <Details item={item} />
    </div>
  ));
  if (inline) return <>{list}</>;
  return (
    <div
      role="alert"
      className="stack"
      style={{
        padding: 'var(--space-4) clamp(24px, 4vw, 64px)',
        background: items.some((item) => item.waiting) ? 'var(--bad-soft)' : 'var(--lamp-soft)',
        borderBottom: '1px solid var(--glass-border)',
      }}
    >
      {list}
    </div>
  );
}
