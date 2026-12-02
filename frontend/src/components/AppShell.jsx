import { createContext, useContext, useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Box, Collapse, Drawer, IconButton, List, ListItemButton, ListItemIcon, ListItemText, Stack, Tooltip, Typography, Menu, MenuItem, Divider, Select, useMediaQuery, Button } from '@mui/material';
import ExpandMore from '@mui/icons-material/ExpandMore';
import KeyboardDoubleArrowLeft from '@mui/icons-material/KeyboardDoubleArrowLeft';
import KeyboardDoubleArrowRight from '@mui/icons-material/KeyboardDoubleArrowRight';
import MenuIcon from '@mui/icons-material/Menu';
import HomeOutlined from '@mui/icons-material/HomeOutlined';
import PeopleOutline from '@mui/icons-material/PeopleOutline';
import EventNoteOutlined from '@mui/icons-material/EventNoteOutlined';
import FitnessCenterOutlined from '@mui/icons-material/FitnessCenterOutlined';
import SportsOutlined from '@mui/icons-material/SportsOutlined';
import CreditCardOutlined from '@mui/icons-material/CreditCardOutlined';
import PointOfSaleOutlined from '@mui/icons-material/PointOfSaleOutlined';
import Inventory2Outlined from '@mui/icons-material/Inventory2Outlined';
import BuildOutlined from '@mui/icons-material/BuildOutlined';
import ReportProblemOutlined from '@mui/icons-material/ReportProblemOutlined';
import SupportAgentOutlined from '@mui/icons-material/SupportAgentOutlined';
import CampaignOutlined from '@mui/icons-material/CampaignOutlined';
import ForumOutlined from '@mui/icons-material/ForumOutlined';
import InsightsOutlined from '@mui/icons-material/InsightsOutlined';
import SettingsOutlined from '@mui/icons-material/SettingsOutlined';
import ManageSearchOutlined from '@mui/icons-material/ManageSearchOutlined';
import CalendarMonthOutlined from '@mui/icons-material/CalendarMonthOutlined';
import EventAvailableOutlined from '@mui/icons-material/EventAvailableOutlined';
import BarChartOutlined from '@mui/icons-material/BarChartOutlined';
import QrCode2Outlined from '@mui/icons-material/QrCode2Outlined';
import ChatBubbleOutline from '@mui/icons-material/ChatBubbleOutline';
import NotificationsNoneOutlined from '@mui/icons-material/NotificationsNoneOutlined';
import PersonOutline from '@mui/icons-material/PersonOutline';
import PersonSearchOutlined from '@mui/icons-material/PersonSearchOutlined';
import HelpOutline from '@mui/icons-material/HelpOutline';
import ApartmentOutlined from '@mui/icons-material/ApartmentOutlined';
import LogoutOutlined from '@mui/icons-material/LogoutOutlined';
import KeyboardArrowDown from '@mui/icons-material/KeyboardArrowDown';
import GymBrand from './GymBrand';
import NotificationsMenu from './NotificationsMenu';
import ChangePasswordDialog from './ChangePasswordDialog';
import { UserAvatar, StatusChip } from './ui';
import { useAuth, homeFor, portalOf } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api, { errMsg } from '../api';
import { brand } from '../theme';

const ADMIN_GROUPS = [
  ['Overview', [['', 'Dashboard', HomeOutlined], ['reports', 'Reports & Analytics', InsightsOutlined]]],
  ['Members & Attendance', [['members', 'Members', PeopleOutline], ['attendance', 'Attendance', EventNoteOutlined]]],
  ['Coaching & Programs', [['programs', 'Programs', FitnessCenterOutlined], ['coaches', 'Coaches', SportsOutlined], ['bookings', 'Coach Bookings', EventAvailableOutlined]]],
  ['Sales & Payments', [['billing', 'Payments & Billing', CreditCardOutlined], ['pos', 'Point of Sale', PointOfSaleOutlined], ['inventory', 'Inventory', Inventory2Outlined]]],
  ['Facility & Support', [['equipment', 'Equipment', BuildOutlined], ['incidents', 'Incident Reports', ReportProblemOutlined], ['support', 'Customer Support', SupportAgentOutlined]]],
  ['Communication', [['notifications', 'Notification Management', CampaignOutlined], ['community', 'Community', ForumOutlined], ['inbox', 'My Notifications', NotificationsNoneOutlined]]],
  ['Administration', [['settings', 'System Settings', SettingsOutlined], ['audit', 'Audit Logs', ManageSearchOutlined]]],
];
const STAFF_PAGES = ['', 'members', 'attendance', 'bookings', 'billing', 'pos', 'inventory', 'equipment', 'incidents', 'support', 'community', 'inbox'];
const onlyPages = (groups, pages) => groups.map(([g, items]) => [g, items.filter(([p]) => pages.includes(p))]).filter(([, items]) => items.length);

const NAV = {
  member: [
    ['Home', [['', 'Dashboard', HomeOutlined]]],
    ['Training', [['programs', 'Programs', FitnessCenterOutlined], ['coaches', 'Find a Coach', PersonSearchOutlined], ['bookings', 'Bookings', EventAvailableOutlined], ['progress', 'Progress', BarChartOutlined]]],
    ['Connect', [['messages', 'Messages', ChatBubbleOutline], ['community', 'Community', ForumOutlined], ['notifications', 'Notifications', NotificationsNoneOutlined]]],
    ['My Account', [['payments', 'Payments', CreditCardOutlined], ['profile', 'Profile', PersonOutline], ['help', 'Help & Reports', HelpOutline]]],
  ],
  coach: [
    ['Home', [['', 'Dashboard', HomeOutlined]]],
    ['Coaching', [['schedule', 'My Schedule', CalendarMonthOutlined], ['bookings', 'Bookings', EventAvailableOutlined], ['programs', 'Programs', EventNoteOutlined], ['attendance', 'Attendance', QrCode2Outlined]]],
    ['Clients', [['clients', 'My Clients', PeopleOutline], ['progress', 'Client Progress', BarChartOutlined], ['messages', 'Messages', ChatBubbleOutline]]],
    ['Connect', [['community', 'Community', ForumOutlined], ['notifications', 'Notifications', NotificationsNoneOutlined]]],
    ['My Account', [['profile', 'Profile', PersonOutline], ['help', 'Help & Reports', HelpOutline]]],
  ],
  admin: ADMIN_GROUPS,
  receptionist: onlyPages(ADMIN_GROUPS, STAFF_PAGES),
  platform: [['Platform', [['', 'Gyms', ApartmentOutlined]]]],
};
const ROLE_LABEL = { member: 'Member', coach: 'Coach', admin: 'Administrator', receptionist: 'Staff', platform: 'Platform Admin' };
const SIDEBAR = 252;
const RAIL = 76;
const store = {
  get(key, fallback) {
    try {
      const v = localStorage.getItem(key);
      return v === null ? fallback : JSON.parse(v);
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      return undefined;
    }
    return undefined;
  },
};

const TitleContext = createContext(() => {});
export function usePageTitle(title, sub) {
  const set = useContext(TitleContext);
  useEffect(() => {
    set({ title, sub });
  }, [title, sub, set]);
}

export function useBase() {
  const { role } = useAuth();
  return homeFor(role);
}

function CoachAvailability() {
  const { account, setSession } = useAuth();
  const toast = useToast();
  const change = async (e) => {
    try {
      const { data } = await api.patch('/coaches/me/availability', { availabilityStatus: e.target.value });
      setSession((s) => ({ ...s, account: { ...s.account, ...data } }));
      toast(`You are now shown as ${data.availabilityStatus}`);
    } catch (err) {
      toast(errMsg(err), 'error');
    }
  };
  return (
    <Select value={account?.availabilityStatus || 'Unavailable'} onChange={change} size="small" sx={{ fontWeight: 700, minWidth: 140 }} inputProps={{ 'aria-label': 'Your availability' }}>
      {['Available', 'In Session', 'Unavailable'].map((s) => <MenuItem key={s} value={s}><StatusChip label={s} /></MenuItem>)}
    </Select>
  );
}

export default function AppShell() {
  const { account, gym, role, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const mobile = useMediaQuery('(max-width:900px)');
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(null);
  const [pw, setPw] = useState(false);
  const [head, setHead] = useState({ title: '', sub: '' });
  const [mini, setMiniRaw] = useState(() => store.get('gymora:sidebar:mini', false));
  const [closed, setClosedRaw] = useState(() => store.get(`gymora:sidebar:closed:${role}`, {}));
  const setMini = (v) => {
    setMiniRaw(v);
    store.set('gymora:sidebar:mini', v);
  };
  const toggleGroup = (g) => setClosedRaw((c) => {
    const next = { ...c, [g]: !c[g] };
    store.set(`gymora:sidebar:closed:${role}`, next);
    return next;
  });

  const base = homeFor(role);
  const groups = NAV[role] || [];
  const signOut = () => {
    const portal = portalOf(role);
    logout();
    navigate(`/${portal}/login`);
  };

  useEffect(() => setOpen(false), [location.pathname]);
  useEffect(() => {
    const active = groups.find(([, items]) => items.some(([p]) => (p ? location.pathname.startsWith(`${base}/${p}`) : location.pathname === base)));
    if (active && closed[active[0]]) toggleGroup(active[0]);
  }, [location.pathname]);

  const isActive = (path) => (path ? location.pathname.startsWith(`${base}/${path}`) : location.pathname === base);
  const sidebar = (compact) => (
    <Box sx={{ width: compact ? RAIL : SIDEBAR, p: compact ? 1.25 : 2, display: 'flex', flexDirection: 'column', height: '100%', transition: 'width .2s' }}>
      <Stack direction="row" alignItems="flex-start" justifyContent={compact ? 'center' : 'space-between'} spacing={1}>
        {!compact && <Box sx={{ px: 1, pt: 0.5, minWidth: 0 }}><GymBrand gym={gym} height={28} maxWidth={170} onClick={() => navigate(base)} /></Box>}
        {!mobile && (
          <Tooltip title={compact ? 'Expand sidebar' : 'Collapse sidebar'} placement="right">
            <IconButton size="small" onClick={() => setMini(!compact)} aria-label={compact ? 'Expand sidebar' : 'Collapse sidebar'} sx={{ border: `1px solid ${brand.line}`, mt: 0.5, flex: 'none' }}>
              {compact ? <KeyboardDoubleArrowRight fontSize="small" /> : <KeyboardDoubleArrowLeft fontSize="small" />}
            </IconButton>
          </Tooltip>
        )}
      </Stack>
      {!compact && gym?.logoUrl && <Typography variant="caption" color="text.secondary" sx={{ px: 1, mt: 0.8 }}>{gym.name}</Typography>}
      {!compact && <Box sx={{ px: 1, mt: 0.5 }}><StatusChip label={`${ROLE_LABEL[role]} portal`} color={role === 'admin' ? 'amber' : role === 'receptionist' ? 'blue' : 'grey'} /></Box>}
      <Box component="nav" aria-label="Main menu" sx={{ mt: 1 }}>
        {groups.map(([group, items], gi) => {
          const hasActive = items.some(([p]) => isActive(p));
          const open = compact || groups.length === 1 || !closed[group];
          return (
            <Box key={group} sx={{ mt: gi ? (compact ? 0.75 : 1) : 0.5, ...(compact && gi ? { pt: 0.75, borderTop: `1px solid ${brand.line}` } : {}) }}>
              {!compact && groups.length > 1 && (
                <Box
                  component="button"
                  type="button"
                  onClick={() => toggleGroup(group)}
                  aria-expanded={open}
                  sx={{ all: 'unset', boxSizing: 'border-box', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', px: 1.5, py: 0.6, borderRadius: 1.5, color: 'text.secondary', '&:hover': { bgcolor: brand.fill, color: brand.ink }, '&:focus-visible': { outline: `2px solid ${brand.yellow}` } }}
                >
                  <Typography component="span" sx={{ fontSize: 10.5, fontWeight: 800, letterSpacing: 0.9, textTransform: 'uppercase', color: hasActive && !open ? brand.yellowInk : 'inherit' }}>{group}</Typography>
                  <ExpandMore sx={{ fontSize: 18, transition: 'transform .2s', transform: open ? 'rotate(0deg)' : 'rotate(-90deg)' }} />
                </Box>
              )}
              <Collapse in={open} timeout="auto">
                <List disablePadding sx={{ display: 'flex', flexDirection: 'column', gap: 0.25 }}>
                  {items.map(([path, label, Icon]) => {
                    const btn = (
                      <ListItemButton key={path} component={NavLink} to={path ? `${base}/${path}` : base} end={!path} selected={isActive(path)} aria-label={compact ? label : undefined} sx={{ py: 0.7, justifyContent: compact ? 'center' : 'flex-start', px: compact ? 1 : 2 }}>
                        <ListItemIcon sx={{ minWidth: compact ? 0 : 36, color: brand.ink }}><Icon fontSize="small" /></ListItemIcon>
                        {!compact && <ListItemText primary={label} primaryTypographyProps={{ fontWeight: 600, fontSize: 14 }} />}
                      </ListItemButton>
                    );
                    return compact ? <Tooltip key={path} title={label} placement="right">{btn}</Tooltip> : btn;
                  })}
                </List>
              </Collapse>
            </Box>
          );
        })}
      </Box>
      <Box sx={{ mt: 'auto', pt: 2, borderTop: `1px solid ${brand.line}` }}>
        {compact ? (
          <Tooltip title="Log out" placement="right"><IconButton onClick={signOut} aria-label="Log out" sx={{ display: 'flex', mx: 'auto' }}><LogoutOutlined /></IconButton></Tooltip>
        ) : (
          <Button fullWidth variant="outlined" startIcon={<LogoutOutlined />} onClick={signOut}>Log out</Button>
        )}
      </Box>
    </Box>
  );

  return (
    <TitleContext.Provider value={setHead}>
      <Box sx={{ display: 'flex', minHeight: '100vh' }}>
        {mobile ? (
          <Drawer open={open} onClose={() => setOpen(false)}>{sidebar(false)}</Drawer>
        ) : (
          <Box sx={{ width: mini ? RAIL : SIDEBAR, flex: 'none', borderRight: `1px solid ${brand.line}`, position: 'sticky', top: 0, height: '100vh', overflowY: 'auto', overflowX: 'hidden', transition: 'width .2s' }}>{sidebar(mini)}</Box>
        )}
        <Box component="main" sx={{ flex: 1, minWidth: 0, px: { xs: 2, md: 3.5 }, py: { xs: 2, md: 3 } }}>
          <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 2.5, gap: 2, flexWrap: 'wrap' }}>
            <Stack direction="row" spacing={1} alignItems="flex-start">
              {mobile && <IconButton onClick={() => setOpen(true)} aria-label="Open menu" sx={{ mt: -0.5 }}><MenuIcon /></IconButton>}
              <Box>
                <Typography variant="h4" component="h1">{head.title}</Typography>
                {head.sub && <Typography variant="subtitle2">{head.sub}</Typography>}
              </Box>
            </Stack>
            <Stack direction="row" spacing={1.5} alignItems="center">
              {role === 'coach' && <CoachAvailability />}
              {role !== 'platform' && <NotificationsMenu />}
              <Stack direction="row" spacing={1} alignItems="center" onClick={(e) => setMenu(e.currentTarget)} sx={{ cursor: 'pointer' }}>
                <UserAvatar name={account?.name} src={account?.avatarUrl} />
                <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
                  <Typography variant="body2" fontWeight={800} lineHeight={1.2}>{account?.name}</Typography>
                  <Typography variant="caption" sx={{ color: brand.yellow, fontWeight: 700 }}>{ROLE_LABEL[role]}</Typography>
                </Box>
                <KeyboardArrowDown fontSize="small" />
              </Stack>
              <Menu anchorEl={menu} open={!!menu} onClose={() => setMenu(null)}>
                <MenuItem disabled><Typography variant="caption">{account?.email}</Typography></MenuItem>
                <Divider />
                <MenuItem onClick={() => { setMenu(null); setPw(true); }}>Change password</MenuItem>
                <MenuItem onClick={signOut}>Log out</MenuItem>
              </Menu>
            </Stack>
          </Stack>
          <Outlet />
        </Box>
      </Box>
      <ChangePasswordDialog open={pw} onClose={() => setPw(false)} />
    </TitleContext.Provider>
  );
}
