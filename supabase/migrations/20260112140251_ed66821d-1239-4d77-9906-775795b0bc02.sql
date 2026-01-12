-- Add RLS policies for consent_ledger table

-- Allow users to insert their own consent records
CREATE POLICY "Users can log their own consent"
  ON public.consent_ledger FOR INSERT
  WITH CHECK (
    participant_id IN (
      SELECT id FROM public.event_participants 
      WHERE user_id = auth.uid()
    )
  );

-- Allow users to view their own consent history
CREATE POLICY "Users can view their consent history"
  ON public.consent_ledger FOR SELECT
  USING (
    participant_id IN (
      SELECT id FROM public.event_participants 
      WHERE user_id = auth.uid()
    )
  );