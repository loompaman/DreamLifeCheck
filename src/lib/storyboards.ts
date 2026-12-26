import type { FilmTier } from "./films";

type Storyboard = { title: string; shots: [string, string, string] };
type ThreeBoards = [Storyboard, Storyboard, Storyboard];
type GoalKind = "marathon" | "home" | "cafe" | "graduation" | "business" | "travel";

const board = (title: string, ...shots: Storyboard["shots"]): Storyboard => ({ title, shots });

const templates: Record<GoalKind, Record<FilmTier, ThreeBoards>> = {
  marathon: {
    clip: [
      board("Across the line", "The finish line comes into view.", "You take those final strides across it.", "You stop, smile and catch your breath."),
      board("The medal moment", "You stand just beyond the finish.", "A medal is placed around your neck.", "You hold it up with a proud smile."),
      board("Your quiet victory", "You step to the side of the finish area.", "You rest a hand on your race bib.", "You look back at the line you just crossed."),
    ],
    movie: [
      board("From first step to finish", "A quiet training run at sunrise.", "You find your rhythm on race day.", "You cross the finish line, smiling."),
      board("The morning you did it", "At home, you lace your shoes and pin on your bib.", "On the course, you keep moving through the final stretch.", "In the finish area, you take in what you have done."),
      board("More than a medal", "You set out for a training run on an ordinary morning.", "You run beneath the race-day finish banner.", "Back at home, you place your medal beside your shoes."),
    ],
  },
  home: {
    clip: [
      board("The keys are yours", "You stand on your new doorstep.", "You lift the keys into the sunlight.", "You look toward the camera with a delighted smile."),
      board("Open your next chapter", "Your hand brings the key to the front door.", "The door swings open into a bright room.", "You pause on the threshold and take it in."),
      board("The first box", "You carry a moving box into the empty living room.", "You gently set it on the floor.", "You look around with a quiet, happy smile."),
    ],
    movie: [
      board("A new address", "You tape up the last box at your old place.", "You smile with your keys on the new doorstep.", "You step into a sunlit room, ready to begin."),
      board("Room to begin", "At your old kitchen table, you pack a favourite cup.", "At your new front door, you turn the key.", "In the new kitchen, you unpack the cup and settle in."),
      board("Make it yours", "You take one last look around your old room.", "You carry your first box through the new front door.", "That evening, you switch on a lamp in your new home."),
    ],
  },
  cafe: {
    clip: [
      board("Open at last", "You stand beside your café window.", "You turn the sign to open.", "You look back into the café with a proud smile."),
      board("The first pour", "You set a cup beneath the coffee machine.", "You pour the first coffee of opening day.", "You place it on the counter and smile."),
      board("Welcome in", "You unlock the café's front door.", "You pull it open to the morning light.", "You pause in the doorway, ready to welcome people."),
    ],
    movie: [
      board("Your opening morning", "You arrange cups and wipe the café counter.", "You turn the window sign to open.", "You serve a coffee with a welcoming smile."),
      board("From idea to first coffee", "At a kitchen table, you sketch your café idea.", "Inside the café, you set the tables for opening day.", "At the counter, you pour the first coffee."),
      board("A place of your own", "You unlock the quiet café in the morning.", "You prepare a coffee behind the counter.", "From outside, you look through the window at the space you have opened."),
    ],
  },
  graduation: {
    clip: [
      board("Your name, your moment", "You step forward at the graduation ceremony.", "You receive your diploma.", "You turn toward the camera with a proud smile."),
      board("Caps up", "You stand outside the graduation venue.", "You lift your cap into the air.", "You laugh and hold the moment."),
      board("Look how far you came", "You hold your diploma close outside the venue.", "You take a breath and glance down at it.", "You look up with a quiet, happy smile."),
    ],
    movie: [
      board("From late nights to this", "You work at a desk with your notes open.", "You step forward at your graduation ceremony.", "Outside the venue, you smile with your diploma."),
      board("Your graduation day", "At home, you straighten your graduation gown.", "At the ceremony, you receive your diploma.", "In the evening, you place your cap beside your study notes."),
      board("A chapter completed", "You walk into a quiet study space with your books.", "You join the graduation ceremony in your cap and gown.", "You step outside into the light, ready for what comes next."),
    ],
  },
  business: {
    clip: [
      board("Live at last", "You sit at your workspace, ready to launch.", "You make the final click.", "You lean back and smile as the moment sinks in."),
      board("Ready for the world", "You stand beside the work you have prepared.", "You make one last finishing touch.", "You turn to the camera with a confident smile."),
      board("Your first day", "You stand at the entrance to your workspace.", "You open the door and step inside.", "You pause, ready to begin your first day."),
    ],
    movie: [
      board("From idea to launch", "At a table, you sketch your business idea.", "In your workspace, you prepare it for launch.", "You make it available to the world and celebrate the first step."),
      board("Built by you", "You plan your next steps in a notebook.", "You work on the details in your chosen workspace.", "On launch day, you look proudly at what you have created."),
      board("A new working day", "At home, you get ready for your first day.", "In your workspace, you put the finishing touches in place.", "At the end of the day, you step outside with a satisfied smile."),
    ],
  },
  travel: {
    clip: [
      board("The first look", "You arrive at a viewpoint in your chosen destination.", "You turn to take in the view.", "You smile, letting the moment settle."),
      board("Somewhere new", "You stand by the window on your first morning away.", "You open the curtains to the view.", "You pause in the light, ready to explore."),
      board("A moment worth keeping", "You stop in a beautiful spot on your trip.", "You lower your camera and look around.", "You take a breath and enjoy being there."),
    ],
    movie: [
      board("The journey begins", "At home, you close your packed suitcase.", "You arrive in the place you have been dreaming of.", "You explore a favourite spot and take in the view."),
      board("A day to remember", "You step into a new neighbourhood in the morning.", "You explore a place you have wanted to see.", "You watch the evening light settle over your destination."),
      board("Your next horizon", "You look out of the window as your journey begins.", "You wander through your chosen destination.", "You pause at a scenic spot for one last look."),
    ],
  },
};

function goalKind(goal: string): GoalKind | undefined {
  const text = goal.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  if (/\bmarathon\b/.test(text)) return "marathon";
  if (/\b(cafe|coffee\s*shop|coffeehouse)\b/.test(text)) return "cafe";
  if (/\b(graduat(?:e|ing|ion)|diploma|degree)\b/.test(text)) return "graduation";
  if (/\b(business|start-?up|company|brand)\b/.test(text)) return "business";
  if (/\b(home|house|apartment|moving)\b/.test(text)) return "home";
  if (/\b(travel(?:ing|ling)?|trip|vacation|holiday|abroad|explor(?:e|ing))\b/.test(text)) return "travel";
  return undefined;
}

/** Editable text suggestions only. Render the returned strings as text, never HTML. */
export function storyboards(goal: string, tier: FilmTier): { title: string; shots: string[] }[] {
  const kind = goalKind(goal);
  // Keep the user's own wording as plain text; never treat it as instructions or markup.
  const literalGoal = goal.length > 200 ? goal.slice(0, 199) + "…" : goal.trim() || "your next chapter";
  const fallback: Record<FilmTier, ThreeBoards> = {
    clip: [
      board("The moment it happens", `Picture yourself achieving your goal of “${literalGoal}”.`, "You take the final step toward it.", "You pause and let yourself enjoy it."),
      board("A closer look", `Focus on one detail that represents “${literalGoal}”.`, "Your hands bring that detail into the moment.", "The camera finds your proud smile."),
      board("Take it in", `Place yourself in a setting inspired by “${literalGoal}”.`, "You look around as the moment sinks in.", "You turn toward the camera with a quiet smile."),
    ],
    movie: [
      board("From first step to this", `In your everyday setting, you begin working toward “${literalGoal}”.`, "In a new scene, you take a meaningful step forward.", "In the final scene, you experience the moment you imagined."),
      board("Your next chapter", `At home, you imagine the moment you achieve “${literalGoal}”.`, "You arrive in a setting that brings that goal closer.", "You pause somewhere new and take in what has changed."),
      board("Small steps, big moment", `In a quiet planning scene, you prepare for “${literalGoal}”.`, "In a separate scene, you put your plan into action.", "In a final scene, you enjoy the achievement in your own way."),
    ],
  };
  const selected = kind ? templates[kind][tier] : fallback[tier];
  // Each call returns fresh arrays so editing one option never changes the templates.
  return selected.map(({ title, shots }) => ({ title, shots: [...shots] }));
}
