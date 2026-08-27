-- Growth RPCs are service_role only. Default PUBLIC execute would leak admin metrics.

revoke all on function public.growth_visit_summary(int) from anon, authenticated;
revoke all on function public.growth_visits_over_time(int) from anon, authenticated;
revoke all on function public.growth_unconverted_paths(int, int) from anon, authenticated;
revoke all on function public.growth_user_summary(int) from anon, authenticated;
revoke all on function public.growth_signups_over_time(int) from anon, authenticated;
revoke all on function public.growth_top_operations(int, int) from anon, authenticated;
revoke all on function public.growth_usage_heatmap(int) from anon, authenticated;
