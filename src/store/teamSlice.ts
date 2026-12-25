import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";
import { fetchTeam } from "@/lib/api";
import type { Invite, Member } from "@/types/team";

interface TeamState {
  status: "idle" | "loading" | "ready" | "failed";
  error: string | null;
  members: Member[];
  pendingInvites: Invite[];
  currentUserId: string;
}

const initialState: TeamState = {
  status: "idle",
  error: null,
  members: [],
  pendingInvites: [],
  currentUserId: "",
};

export const loadTeam = createAsyncThunk("team/load", fetchTeam, {
  // React Strict Mode runs effects twice in dev. This skips the second request.
  condition: (_, { getState }) => {
    const { team } = getState() as { team: TeamState };
    return team.status !== "loading" && team.status !== "ready";
  },
});

const teamSlice = createSlice({
  name: "team",
  initialState,
  reducers: {
    inviteAdded(state, action: PayloadAction<Invite>) {
      state.pendingInvites.unshift(action.payload);
    },
    currentUserChanged(state, action: PayloadAction<string>) {
      state.currentUserId = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadTeam.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(loadTeam.fulfilled, (state, { payload }) => {
        state.status = "ready";
        state.members = payload.members;
        state.currentUserId = payload.currentUserId;
      })
      .addCase(loadTeam.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message ?? "Something went wrong.";
      });
  },
});

export const { inviteAdded, currentUserChanged } = teamSlice.actions;
export default teamSlice.reducer;
