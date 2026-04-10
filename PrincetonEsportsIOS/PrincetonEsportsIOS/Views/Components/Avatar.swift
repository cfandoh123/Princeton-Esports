import SwiftUI

struct Avatar: View {
    let name: String
    var size: CGFloat = 44
    var status: PresenceStatus? = nil

    private var initials: String {
        let parts = name.split(separator: " ").prefix(2)
        return parts.map { String($0.prefix(1)).uppercased() }.joined()
    }

    var body: some View {
        ZStack(alignment: .bottomTrailing) {
            Text(initials.isEmpty ? "?" : initials)
                .font(.system(size: size * 0.38, weight: .bold))
                .foregroundStyle(.white)
                .frame(width: size, height: size)
                .background(
                    LinearGradient(
                        colors: [Theme.orange, Theme.orangeBright],
                        startPoint: .topLeading, endPoint: .bottomTrailing
                    )
                )
                .clipShape(Circle())

            if let status, status != .offline {
                Circle()
                    .fill(status == .online ? Theme.success : Theme.warning)
                    .frame(width: size * 0.28, height: size * 0.28)
                    .overlay(Circle().stroke(Theme.bg, lineWidth: 2))
            }
        }
    }
}

struct StatusBadge: View {
    let status: PresenceStatus
    var body: some View {
        HStack(spacing: 6) {
            Circle()
                .fill(color)
                .frame(width: 8, height: 8)
            Text(label)
                .font(.caption)
                .foregroundStyle(Theme.textSecondary)
        }
    }

    private var color: Color {
        switch status {
        case .online: return Theme.success
        case .busy:   return Theme.warning
        case .offline: return Theme.textMuted
        }
    }

    private var label: String {
        switch status {
        case .online: return "Online"
        case .busy:   return "Busy"
        case .offline: return "Offline"
        }
    }
}
