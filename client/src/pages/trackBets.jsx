import {Settings, List } from "lucide-react";
import {PageContainer, Header, StatsGrid, Label, Value, Change, ContentGrid, LeftContent,
        SectionRow, Section, SectionHeader, SectionBody, ListItem, ViewMoreButton, Divider, 
        RightPanel, PanelHeader, PanelBody, PanelStat, StatCard
} from "../styles/trackedbet"

const StatPanel = ({ title, stats }) => (
  <>
    <PanelHeader>{title}</PanelHeader>
    <PanelBody>
      {stats.map((s, i) => (
        <PanelStat key={i}>{s}</PanelStat>
      ))}
    </PanelBody>
  </>
);


const TrackedBets = () => {
  return (
    <PageContainer>
      <Header>
         Tracked Bets
      </Header>

      <StatsGrid>
        <StatCard>
          <Label>Today so far</Label>
          <Value>EUR10.2</Value>
        </StatCard>

        <StatCard>
          <Label>Yesterday</Label>
          <Value>EUR7.2</Value>
          <Change positive>+EUR3.12</Change>
        </StatCard>

        <StatCard>
          <Label>This month so far</Label>
          <Value>EUR30.12</Value>
          <Change negative>-EUR1.82</Change>
        </StatCard>

        <StatCard>
          <Label>Last month</Label>
          <Value>EUR140.15</Value>
          <Change positive>+EUR10.28</Change>
        </StatCard>
      </StatsGrid>

      <ContentGrid>
        <LeftContent>
          <SectionRow>
            {/* Upcoming Bets */}
            <Section>
              <SectionHeader bg="#2563eb">
                <List size={18} />
                Upcoming Bets <span>328</span>
              </SectionHeader>
              <SectionBody>
                <ListItem>VfL Wolfsburg vs. Holstein Kiel @BIA NEW</ListItem>
                <ListItem>Frosinone vs. Virtus Entella @Bet365</ListItem>
                <ListItem>Severstal vs. Amur Khabarovsk @Dbet</ListItem>
                <ListItem>Zdenek Kolar vs. Varillas @Expekt</ListItem>
                <ViewMoreButton>View all</ViewMoreButton>
              </SectionBody>
            </Section>

            {/* Settings */}
            <Section>
              <SectionHeader bg="#16a34a">
                <Settings size={18} />
                Settings
              </SectionHeader>
              <SectionBody>
                <p><strong>Default objects</strong></p>
                <p>Tipster: Mom</p>
                <p>Sport: Soccer</p>
                <Divider />
                <p><strong>Stake settings</strong></p>
                <p>1 unit = EUR100</p>
                <ViewMoreButton>Go to settings</ViewMoreButton>
              </SectionBody>
            </Section>
          </SectionRow>
        </LeftContent>

        <RightPanel>
          <StatPanel title="Today" stats={["Bets: 0", "Turnover: 0", "ROI: 0%"]} />
          <StatPanel title="Yesterday" stats={["Bets: 3", "ROI: 95.7%", "Net profit: -0.1"]} />
          <StatPanel title="Week" stats={["137.5% ROI", "+7.9"]} />
        </RightPanel>
      </ContentGrid>
    </PageContainer>
  );
};

export default TrackedBets;
