import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box, Card, CardContent, Divider, Typography, Button,
  Chip, CircularProgress, Alert, List, ListItem, ListItemText,
} from "@mui/material";
import { getActivityById, getActivityRecommendation } from "../services/api";

const StatBox = ({ label, value, color }) => (
  <Box sx={{
    flex: 1, textAlign: "center", p: 2.5,
    bgcolor: "#f8f9fa", borderRadius: 2, border: "1px solid rgba(0,0,0,0.05)",
  }}>
    <Typography variant="h3" fontWeight={800} color={color}>{value}</Typography>
    <Typography variant="caption" color="text.secondary">{label}</Typography>
  </Box>
);

const TYPE_EMOJI = { RUNNING: "🏃", WALKING: "🚶", CYCLING: "🚴" };

const ActivityDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activity, setActivity] = useState(null);
  const [recommendation, setRecommendation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        const [activityRes, recRes] = await Promise.allSettled([
          getActivityById(id),
          getActivityRecommendation(id),
        ]);

        if (activityRes.status === "fulfilled") {
          setActivity(activityRes.value.data);
        } else {
          setError("Could not load activity details.");
        }

        if (recRes.status === "fulfilled") {
          // Backend returns Recommendation object directly
          setRecommendation(recRes.value.data);
        }
        // 404 = not ready yet → recommendation stays null → shows "generating" card

      } catch (err) {
        setError("Something went wrong.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  if (loading) return (
    <Box sx={{ display: "flex", justifyContent: "center", py: 10 }}>
      <CircularProgress />
    </Box>
  );

  if (error) return <Alert severity="error">{error}</Alert>;
  if (!activity) return <Alert severity="warning">Activity not found.</Alert>;

  return (
    <Box>
      <Button onClick={() => navigate("/activities")} sx={{ mb: 2, fontWeight: 600 }}>
        ← Back to Activities
      </Button>

      {/* ── Activity Card ─────────────────────────────────── */}
      <Card sx={{ mb: 3, borderRadius: 3, boxShadow: "0 2px 16px rgba(0,0,0,0.08)" }}>
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 3 }}>
            <Typography fontSize="2.8rem">
              {TYPE_EMOJI[activity.type] || "💪"}
            </Typography>
            <Box>
              <Typography variant="h5" fontWeight={800}>{activity.type}</Typography>
              {activity.createdAt && (
                <Typography variant="caption" color="text.secondary">
                  {new Date(activity.createdAt).toLocaleString()}
                </Typography>
              )}
            </Box>
          </Box>
          <Box sx={{ display: "flex", gap: 2 }}>
            <StatBox label="Minutes"        value={activity.duration}        color="primary.main" />
            <StatBox label="Calories Burned" value={activity.caloriesBurned} color="error.main"   />
          </Box>
        </CardContent>
      </Card>

      {/* ── AI Recommendation ─────────────────────────────── */}
      {recommendation ? (
        <Card sx={{ borderRadius: 3, boxShadow: "0 2px 16px rgba(0,0,0,0.08)" }}>
          <CardContent sx={{ p: 3 }}>

            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 2 }}>
              <Typography fontSize="1.6rem">🤖</Typography>
              <Typography variant="h5" fontWeight={800}>AI Insights</Typography>
              <Chip
                label="Powered by Gemini"
                size="small"
                sx={{ bgcolor: "#e8f5e9", color: "#2e7d32", fontWeight: 600 }}
              />
            </Box>

            {/* ✅ FIXED: was recommendation.analysis → now recommendation.recommendation */}
            {recommendation.recommendation && (
              <>
                <Typography variant="h6" fontWeight={700} sx={{ mb: 1 }}>📊 Analysis</Typography>
                <Typography color="text.secondary" paragraph sx={{ lineHeight: 1.7 }}>
                  {recommendation.recommendation}
                </Typography>
                <Divider sx={{ my: 2 }} />
              </>
            )}

            {/* ✅ improvements */}
            {recommendation.improvements?.length > 0 && (
              <>
                <Typography variant="h6" fontWeight={700} sx={{ mb: 1 }}>💡 Improvements</Typography>
                <List dense disablePadding sx={{ mb: 1 }}>
                  {recommendation.improvements.map((item, i) => (
                    <ListItem key={i} sx={{ pl: 0, py: 0.3 }}>
                      <ListItemText
                        primary={`• ${item}`}
                        primaryTypographyProps={{ color: "text.secondary", lineHeight: 1.6 }}
                      />
                    </ListItem>
                  ))}
                </List>
                <Divider sx={{ my: 2 }} />
              </>
            )}

            {/* ✅ NEW: suggestions field that was never displayed before */}
            {recommendation.suggestions?.length > 0 && (
              <>
                <Typography variant="h6" fontWeight={700} sx={{ mb: 1 }}>✨ Suggestions</Typography>
                <List dense disablePadding sx={{ mb: 1 }}>
                  {recommendation.suggestions.map((item, i) => (
                    <ListItem key={i} sx={{ pl: 0, py: 0.3 }}>
                      <ListItemText
                        primary={`• ${item}`}
                        primaryTypographyProps={{ color: "text.secondary", lineHeight: 1.6 }}
                      />
                    </ListItem>
                  ))}
                </List>
                <Divider sx={{ my: 2 }} />
              </>
            )}

            {/* ✅ safety */}
            {recommendation.safety?.length > 0 && (
              <>
                <Typography variant="h6" fontWeight={700} sx={{ mb: 1 }}>🛡️ Safety Guidelines</Typography>
                <List dense disablePadding>
                  {recommendation.safety.map((item, i) => (
                    <ListItem key={i} sx={{ pl: 0, py: 0.3 }}>
                      <ListItemText
                        primary={`• ${item}`}
                        primaryTypographyProps={{ color: "text.secondary", lineHeight: 1.6 }}
                      />
                    </ListItem>
                  ))}
                </List>
              </>
            )}

          </CardContent>
        </Card>
      ) : (
        <Card sx={{ borderRadius: 3 }}>
          <CardContent sx={{ textAlign: "center", py: 5 }}>
            <Typography fontSize="2.5rem">⏳</Typography>
            <Typography variant="h6" fontWeight={600} mt={1}>AI insights are being generated</Typography>
            <Typography variant="body2" color="text.secondary">
              Check back in a moment.
            </Typography>
          </CardContent>
        </Card>
      )}
    </Box>
  );
};

export default ActivityDetail;