interface DateRangeProps {
  startDate: Date;
  endDate?: Date;
}

export function DateRangeDisplay({ startDate, endDate }: DateRangeProps) {
  const formatter = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    year: 'numeric',
  });

  // Output example: "Dec 30, 2026 through Jan 5, 2027"
  return (
    <p>
        {`
            ${
                formatter.format(startDate)
            } through ${
                endDate ? formatter.format(endDate) : "Present"
            }
        `}
    </p>
  );
}