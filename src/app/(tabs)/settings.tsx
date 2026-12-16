import { KitSettings } from '@/kit/Settings';

export default function Settings() {
  return <KitSettings reminder={{ title: 'PlateWeek', body: "Five minutes to plan next week's dinners?", explain: 'One nudge a week, on the evening you pick.', weekly: true }} />;
}
