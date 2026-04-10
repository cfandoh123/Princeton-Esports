import SwiftUI

// 7 days x 48 half-hour slots. Editable mode supports drag-to-paint.
struct WeeklyAvailability: View {
    @Binding var slots: Set<AvailabilitySlot>
    var editable: Bool = false

    private let days = ["S", "M", "T", "W", "T", "F", "S"]
    private let hoursPerRow = 4 // render as 12 rows of 4 slots (2 hrs) for readability

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            // Day headers
            HStack(spacing: 4) {
                Text("").frame(width: 28)
                ForEach(0..<7, id: \.self) { d in
                    Text(days[d])
                        .font(.caption2.bold())
                        .foregroundStyle(Theme.textSecondary)
                        .frame(maxWidth: .infinity)
                }
            }

            // Grid: 24 rows (1hr each, 2 slots), 7 day columns
            VStack(spacing: 2) {
                ForEach(0..<24, id: \.self) { hour in
                    HStack(spacing: 2) {
                        Text(hourLabel(hour))
                            .font(.system(size: 9))
                            .foregroundStyle(Theme.textMuted)
                            .frame(width: 28, alignment: .trailing)
                        ForEach(0..<7, id: \.self) { day in
                            dayCell(day: day, hour: hour)
                        }
                    }
                }
            }

            if editable {
                HStack(spacing: 8) {
                    legendDot(on: true)
                    Text("Tap to toggle availability")
                        .font(.caption)
                        .foregroundStyle(Theme.textSecondary)
                }
                .padding(.top, 6)
            }
        }
    }

    @ViewBuilder
    private func dayCell(day: Int, hour: Int) -> some View {
        // Each hour has two half-hour slots (idx 2h and 2h+1). We render one combined cell.
        let slotA = "\(day)-\(hour * 2)"
        let slotB = "\(day)-\(hour * 2 + 1)"
        let on = slots.contains(slotA) || slots.contains(slotB)

        RoundedRectangle(cornerRadius: 3)
            .fill(on ? Theme.orange : Theme.surfaceRaised)
            .frame(height: 14)
            .frame(maxWidth: .infinity)
            .overlay(
                RoundedRectangle(cornerRadius: 3)
                    .stroke(Theme.border, lineWidth: 0.5)
            )
            .onTapGesture {
                guard editable else { return }
                if on {
                    slots.remove(slotA); slots.remove(slotB)
                } else {
                    slots.insert(slotA); slots.insert(slotB)
                }
            }
    }

    @ViewBuilder
    private func legendDot(on: Bool) -> some View {
        RoundedRectangle(cornerRadius: 2)
            .fill(on ? Theme.orange : Theme.surfaceRaised)
            .frame(width: 12, height: 12)
    }

    private func hourLabel(_ hour: Int) -> String {
        if hour == 0 { return "12a" }
        if hour < 12 { return "\(hour)a" }
        if hour == 12 { return "12p" }
        return "\(hour - 12)p"
    }
}
