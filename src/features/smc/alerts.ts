import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { Notice } from '../../components/Notifications';
import type { Routes } from './SmcTabs';
import type { useStaff } from './StaffSession';

export function staffAlerts(
  data: ReturnType<typeof useStaff>,
  nav: BottomTabNavigationProp<Routes>,
): Notice[] {
  const medicine = data.open.find((x) => x.category === 'Medicine');
  const notices: Notice[] = [];
  if (data.unread)
    notices.push({
      id:
        'inbox-' +
        data.threads
          .filter((t) => t.unread)
          .map((t) => t.id + t.messages.length)
          .join('-'),
      title: data.unread + ' unread message' + (data.unread === 1 ? '' : 's'),
      body: 'Donor coordination',
      open: () => nav.navigate('Message'),
    });
  if (medicine)
    notices.push({
      id: medicine.id,
      title: 'Medicine supply request',
      body: medicine.name + ' · ' + medicine.status,
      open: () => nav.navigate('Request'),
    });
  data.risk.forEach((child) =>
    notices.unshift({
      id: child.id + '-risk',
      title: 'Care review needed',
      body: 'Child ID ' + child.id + ' · At risk',
      open: () => {
        data.select(child.id);
        nav.navigate('Health');
      },
    }),
  );
  data.follow.forEach((child) =>
    notices.push({
      id: child.id + '-follow-' + child.next,
      title: child.next ? 'Follow-up due' : 'Schedule a follow-up',
      body: child.id + (child.next ? ' · ' + child.next : ''),
      open: () => {
        data.select(child.id);
        nav.navigate('Health');
      },
    }),
  );
  data.support
    .filter((r) => r.state === 'Pending' || r.state === 'Needs review')
    .forEach((r) =>
      notices.push({
        id: r.id + ':' + r.revision,
        title: 'Donation review',
        body: r.item + ' · ' + r.state,
        open: () => nav.navigate('History'),
      }),
    );
  return notices;
}
