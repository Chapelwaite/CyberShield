import { CircleCheck } from 'lucide-react';
import ListManager from '../components/lists/ListManager.jsx';
import { listApi } from '../api/listApi.js';

const tabs = [
  { value: 'IP', label: 'Allowed IPs', placeholder: '8.8.8.8' },
  { value: 'EMAIL', label: 'Allowed emails', placeholder: 'vip@trusted-client.com' },
  { value: 'PHONE', label: 'Allowed phones', placeholder: '+995555000111' },
];

export default function Allowlist() {
  return (
    <ListManager
      title="Allowlist"
      description="Trusted values. The allowlist lowers the spam score and overrides the blocklist unless the score is extremely high."
      addLabel="Add allow item"
      tabs={tabs}
      emptyIcon={CircleCheck}
      emptyHint="Add IPs, emails, or phones you always trust so they're never blocked."
      api={{
        fetch: listApi.getAllowlist,
        add: listApi.addAllowItem,
        remove: listApi.deleteAllowItem,
      }}
    />
  );
}
