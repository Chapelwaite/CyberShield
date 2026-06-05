import { Ban } from 'lucide-react';
import ListManager from '../components/lists/ListManager.jsx';
import { listApi } from '../api/listApi.js';

const tabs = [
  { value: 'IP', label: 'Blocked IPs', placeholder: '185.220.101.7' },
  { value: 'EMAIL', label: 'Blocked emails', placeholder: 'spammer@example.com' },
  { value: 'PHONE', label: 'Blocked phones', placeholder: '+10000000000' },
  { value: 'WORD', label: 'Blocked words', placeholder: 'casino' },
];

export default function Blocklist() {
  return (
    <ListManager
      title="Blocklist"
      description="Values matched here are blocked. A blocked IP, email or phone forces a BLOCKED status."
      addLabel="Add block item"
      tabs={tabs}
      emptyIcon={Ban}
      emptyHint="Add IPs, emails, phones, or spam words to block them from your forms."
      api={{
        fetch: listApi.getBlocklist,
        add: listApi.addBlockItem,
        remove: listApi.deleteBlockItem,
      }}
    />
  );
}
