import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Card, CardActionArea, CardContent, Grid, Typography,
  Box, Chip, Skeleton, Alert,
} from "@mui/material";
import { getActivities } from "../services/api";

const TYPE_META = {
  RUNNING: { emoji: "🏃", bg: "#e8f5e9", chip: "#2e7d32" },
  WALKING: { emoji: "🚶", bg: "#e3f2fd", chip: "#1565c0" },
  CYCLING: { emoji: "🚴", bg: "#fff3e0", chip: "#e65100" },
};

const ActivityCard = ({ activity, onClick }) => {
  const meta = TYPE_META[activity.type] || { emoji: "💪", bg: "#f3e5f5", chip: "#6a1b9a" };
  return (
    <Card sx={{
      borderRadius: 3, height: "100%",
      boxShadow: "0 2px 12px rgba(0,0,0,0.07)",
      border: "1px solid rgba(0,0,0,0.06)",
      transition: "all 0.25s ease",
      "&:hover": { transform: "translateY(-4px)", boxShadow: "0 8px 28px rgba(0,0,0,0.13)" },
    }}>
      <CardActionArea onClick={onClick} sx={{ height: "100%", display: "flex", flexDirection: "column", alignItems: "stretch" }}>
        <Box sx={{ bgcolor: meta.bg, p: 2, display: "flex", alignItems: "center", gap: 1.5 }}>
          <Typography fontSize="2rem">{meta.emoji}</Typography>
          <Chip
            label={activity.type}
            size="small"
            sx={{ bgcolor: meta.chip, color: "white", fontWeight: 700, fontSize: "0.7rem" }}
          />
        </Box>
        <CardContent sx={{ flexGrow: 1 }}>
          <Typography variant="h6" fontWeight={700} gutterBottom>
            {activity.type.charAt(0) + activity.type.slice(1).toLowerCase()}
          </Typography>
          <Box sx={{ display: "flex", gap: 2, mb: 1 }}>
            <Box>
              <Typography variant="caption" color="text.secondary" display="block">Duration</Typography>
              <Typography fontWeight={700} color="primary">{activity.duration} min</Typography>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary" display="block">Calories</Typography>
              <Typography fontWeight={700} color="error">{activity.caloriesBurned} kcal</Typography>
            </Box>
          </Box>
          <Typography variant="caption" color="text.disabled">Tap for AI insights →</Typography>
        </CardContent>
      </CardActionArea>
    </Card>
  );
};

const ActivityList = () => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchActivities = async () => {
      try {
        setLoading(true);
        const response = await getActivities();
        setActivities(response.data || []);
      } catch (err) {
        setError("Failed to load activities. Is your backend running?");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchActivities();
  }, []);

  if (loading) return (
    <Grid container spacing={3} sx={{ mt: 1 }}>
      {[1, 2, 3].map((i) => (
        <Grid size={{ xs: 12, sm: 6, md: 4 }} key={i}>
          <Skeleton variant="rectangular" height={200} sx={{ borderRadius: 3 }} />
        </Grid>
      ))}
    </Grid>
  );

  if (error) return <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>;

  if (activities.length === 0) return (
    <Box sx={{ textAlign: "center", py: 10, color: "text.secondary" }}>
      <Typography fontSize="3.5rem">🏃</Typography>
      <Typography variant="h6" mt={1} fontWeight={600}>No activities yet</Typography>
      <Typography variant="body2">Log your first activity above to get started!</Typography>
    </Box>
  );

  return (
    <Grid container spacing={3} sx={{ mt: 1 }}>
      {activities.map((activity) => (
        <Grid size={{ xs: 12, sm: 6, md: 4 }} key={activity.id}>
          <ActivityCard
            activity={activity}
            onClick={() => navigate(`/activities/${activity.id}`)}
          />
        </Grid>
      ))}
    </Grid>
  );
};

export default ActivityList;