import React, { useState } from "react";
import {
  Box, MenuItem, TextField, FormControl, InputLabel, Select,
  Button, Card, CardContent, Typography, Alert, CircularProgress,
} from "@mui/material";
import { addActivity } from "../services/api";

const ACTIVITY_TYPES = [
  { value: "RUNNING", label: "🏃 Running" },
  { value: "WALKING", label: "🚶 Walking" },
  { value: "CYCLING", label: "🚴 Cycling" },
];

const ActivityForm = ({ onActivityAdded }) => {
  const userId = localStorage.getItem("userId");
  const [activity, setActivity] = useState({
    type: "RUNNING", duration: "", caloriesBurned: "", additionalMetrics: {},
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!activity.duration || !activity.caloriesBurned) {
      setError("Please fill in all fields.");
      return;
    }
    try {
      setLoading(true);
      setError(null);
      await addActivity({ ...activity, userId });
      setSuccess(true);
      setActivity({ type: "RUNNING", duration: "", caloriesBurned: "", additionalMetrics: {} });
      onActivityAdded();                          // triggers re-fetch, no page reload
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError("Failed to add activity. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card sx={{
      mb: 4, borderRadius: 3,
      boxShadow: "0 2px 12px rgba(0,0,0,0.07)",
      border: "1px solid rgba(0,0,0,0.06)",
    }}>
      <CardContent sx={{ p: 3 }}>
        <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
          ➕ Log New Activity
        </Typography>

        {success && <Alert severity="success" sx={{ mb: 2 }}>Activity added successfully! 🎉</Alert>}
        {error   && <Alert severity="error"   sx={{ mb: 2 }} onClose={() => setError(null)}>{error}</Alert>}

        <Box component="form" onSubmit={handleSubmit}>
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel>Activity Type</InputLabel>
            <Select
              value={activity.type}
              label="Activity Type"
              onChange={(e) => setActivity({ ...activity, type: e.target.value })}
            >
              {ACTIVITY_TYPES.map((t) => (
                <MenuItem key={t.value} value={t.value}>{t.label}</MenuItem>
              ))}
            </Select>
          </FormControl>

          <Box sx={{ display: "flex", gap: 2, mb: 2 }}>
            <TextField
              fullWidth label="Duration (minutes)" type="number"
              inputProps={{ min: 1 }}
              value={activity.duration}
              onChange={(e) => setActivity({ ...activity, duration: e.target.value })}
            />
            <TextField
              fullWidth label="Calories Burned" type="number"
              inputProps={{ min: 0 }}
              value={activity.caloriesBurned}
              onChange={(e) => setActivity({ ...activity, caloriesBurned: e.target.value })}
            />
          </Box>

          <Button
            type="submit" variant="contained" size="large" fullWidth
            disabled={!userId || loading}
            sx={{
              borderRadius: 2, py: 1.2, fontWeight: 700,
              background: "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)",
              color: "#0f2027",
              "&:hover": { background: "linear-gradient(135deg, #38f9d7 0%, #43e97b 100%)" },
            }}
          >
            {loading ? <CircularProgress size={22} color="inherit" /> : "Add Activity"}
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
};

export default ActivityForm;