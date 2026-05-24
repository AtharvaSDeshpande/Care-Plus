import { Chip } from '@mui/material';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import BoltRoundedIcon from '@mui/icons-material/BoltRounded';
import GroupsRoundedIcon from '@mui/icons-material/GroupsRounded';

import { TIERS } from '../../contexts/SubscriptionContext.jsx';
import { useTierCopy } from '../../i18n/tiers.js';

const ICONS = {
  AutoAwesomeRounded: AutoAwesomeRoundedIcon,
  BoltRounded: BoltRoundedIcon,
  GroupsRounded: GroupsRoundedIcon,
};

export const TierBadge = ({ tier, size = 'small', sx = {}, filled = false, label }) => {
  const meta = TIERS[tier] || TIERS.free;
  const copy = useTierCopy(meta.id);
  const Icon = ICONS[meta.icon] || AutoAwesomeRoundedIcon;
  return (
    <Chip
      size={size}
      icon={
        <Icon
          sx={{
            fontSize: size === 'small' ? 14 : 16,
            color: `${filled ? '#ffffff' : meta.color} !important`,
          }}
        />
      }
      label={label || copy.short}
      sx={{
        background: filled ? meta.color : meta.accent,
        color: filled ? '#ffffff' : meta.color,
        fontWeight: 700,
        border: filled ? 'none' : `1px solid ${meta.color}33`,
        ...sx,
      }}
    />
  );
};
