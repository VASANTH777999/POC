import React, { useState } from "react";
import Badge from "@mui/material/Badge";
import IconButton from "@mui/material/IconButton";
import NotificationsIcon from "@mui/icons-material/Notifications";
import Popover from "@mui/material/Popover";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import Typography from "@mui/material/Typography";

function NotificationCenter({ notifications, onMarkAllRead }: any) {
  const [anchorEl, setAnchorEl] = useState(null);

  const unreadCount = notifications.filter((n: any) => !n.read).length;

  const handleClick = (event: any) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
    if (onMarkAllRead) {
      onMarkAllRead();
    }
  };

  const open = Boolean(anchorEl);
  const id = open ? "notification-popover" : undefined;

  return (
    <>
      <IconButton color="inherit" style={{ color: "#fff", marginRight: 10 }} onClick={handleClick}>
        <Badge badgeContent={unreadCount} color="error">
          <NotificationsIcon />
        </Badge>
      </IconButton>

      <Popover
        id={id}
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
      >
        {notifications.length === 0 && (
          <Typography sx={{ p: 2 }}>No notifications</Typography>
        )}

        <List sx={{ width: "300px", maxHeight: "400px", overflow: "auto" }}>
          {notifications.map(({ id, message, read }: any) => (
            <ListItem
              key={id}
              sx={{ bgcolor: read ? "background.paper" : "action.selected" }}
            >
              <ListItemText
                primary={message}
                primaryTypographyProps={{
                  fontWeight: read ? "normal" : "bold",
                }}
              />
            </ListItem>
          ))}
        </List>
      </Popover>
    </>
  );
}

export default NotificationCenter;
