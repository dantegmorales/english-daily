import { exportBackup, useSaveFailure, useUnreadable } from '../lib/storage';
import { Icon, toast } from './ui';

/**
 * Tells the learner that the last changes are not saved, on every screen, until a save works again.
 * It stays mounted while saves fail, so a screen reader says it once.
 */
export function SaveNotice() {
  const failed = useSaveFailure();
  // While unreadable data waits, saving is off, and RecoveryNotice says that and what to do.
  const waiting = useUnreadable().some((item) => item.waiting);
  if (!failed || waiting) return null;
  return (
    <div role="alert" className="save-notice">
      <p className="small">
        <strong>Your latest changes are not saved.</strong> The browser storage may be full or blocked. Download a backup before you close this tab.
      </p>
      <button
        className="btn sm"
        onClick={() => {
          exportBackup();
          toast('Backup downloaded');
        }}
      >
        <Icon name="download" /> Download backup
      </button>
    </div>
  );
}
