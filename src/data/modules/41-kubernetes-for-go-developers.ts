import type { Lesson } from "@/types/curriculum";

export const MODULE_41_LESSONS: Lesson[] = [
  {
    id: "41-01",
    moduleId: "41-kubernetes-for-go-developers",
    title: "The Control Plane in One Diagram",
    slug: "the-control-plane-in-one-diagram",
    explanationMarkdown: `# The Control Plane in One Diagram

Your app crashes at 3 a.m. A new copy starts on another machine. No one runs a script. Something inside the cluster noticed the crash and fixed it. That something is the control plane. The control plane is the set of programs that watch the cluster and make decisions. Your app itself is not the control plane. Your app just runs inside it.

These five names come up in every error message, every doc, and every job post. Learn the job of each one and the rest of Kubernetes stops looking like magic:

| Component | Its one job |
| :--- | :--- |
| api-server | stores and serves all cluster objects |
| etcd | the cluster database |
| scheduler | picks a node for each new pod |
| controller-manager | keeps actual state equal to desired state |
| kubelet | runs pods on one node and reports back |

A node is one machine in the cluster. An object is one record of data, such as a pod or a service. Desired state is what you asked for. Actual state is what exists right now.

## Who talks to whom

\`\`\`text
you --request--> api-server --write--> etcd
scheduler    --watch--> api-server
controller   --watch and fix--> api-server
kubelet      --report status--> api-server
\`\`\`

Almost everything goes through the api-server. The scheduler watches the api-server for pods that have no node yet. The controller-manager watches for gaps between what you asked for and what exists. Each kubelet watches for pods assigned to its node and reports their status back.

Only the api-server writes to etcd in this model. Etcd is a key-value store. A key-value store saves data as named keys with values. Keeping one writer avoids two programs changing the same record at the same time.

## What breaks when the control plane stops

If the api-server stops, nothing can change. Running pods keep running for a while. But no pod can be created, deleted, or rescheduled. You also cannot read the current state. If etcd stops, the api-server has nowhere to save or read objects. New requests fail.

If the scheduler stops, new pods stay waiting with no node. Running pods are fine. If the controller-manager stops, lost copies stay lost. Nothing restarts them. If one kubelet stops, only its node is affected. Other nodes keep working.

> **Why it matters:** when a pod is stuck, the first question is which part failed. Pending usually means the scheduler or a node problem. Missing copies usually mean the controller-manager. A refused connection usually means the api-server.

## An honest note about this module

This module builds a small teaching model in Go. The model is not a real cluster. It has no network, no real nodes, and no real containers. It prints the same decisions a real control plane makes, with the same numbers and rules.

That limit is also the point. You can read every line, change a number, and see the decision change. A real cluster hides those steps inside other people's machines.

## The rule to keep

Name the component before you debug the symptom. Pending, missing, refused, and not scheduled each point at a different part. The name tells you where to look first.`,
    exercise: `You join a team and the on-call engineer asks you to list the control plane from memory.

1. Build a slice of five components. Each entry holds a name and its one job.
2. Print a header line: \`control plane:\`.
3. Print one line per component as two leading spaces, the name, a colon, a space, then the job.

\`\`\`
Expected output:
control plane:
  api-server: stores and serves all cluster objects
  etcd: the cluster database
  scheduler: picks a node for each new pod
  controller-manager: keeps actual state equal to desired state
  kubelet: runs pods on one node and reports back
\`\`\``,
    hints: [
      "Put each component in a small struct with a Name and a Job field, then keep them in a slice in diagram order.",
      "Print with one format string: two spaces, the name, a colon, a space, the job, and a newline.",
      "The print line is `fmt.Printf(\"  %s: %s\\n\", c.Name, c.Job)`.",
    ],
    keyTakeaway:
      "The control plane is five jobs: the api-server serves objects, etcd stores them, the scheduler places pods, the controller-manager fixes gaps, and each kubelet runs pods on its node.",
    starterCode: `package main

import "fmt"

type Component struct {
	Name string
	Job  string
}

func components() []Component {
	// TODO: add etcd, scheduler, controller-manager, and kubelet.
	return []Component{
		{"api-server", "stores and serves all cluster objects"},
	}
}

func main() {
	fmt.Println("control plane:")
	for _, c := range components() {
		// TODO: print "  name: job" for each component.
		fmt.Print(c.Name)
	}
}
`,
    solutionCode: `package main

import "fmt"

type Component struct {
	Name string
	Job  string
}

func components() []Component {
	return []Component{
		{"api-server", "stores and serves all cluster objects"},
		{"etcd", "the cluster database"},
		{"scheduler", "picks a node for each new pod"},
		{"controller-manager", "keeps actual state equal to desired state"},
		{"kubelet", "runs pods on one node and reports back"},
	}
}

func main() {
	fmt.Println("control plane:")
	for _, c := range components() {
		fmt.Printf("  %s: %s\\n", c.Name, c.Job)
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the api-server job",
        type: "stdout_contains",
        expected: "api-server: stores and serves all cluster objects",
      },
      {
        id: "t2",
        description: "Prints the kubelet job",
        type: "stdout_contains",
        expected: "kubelet: runs pods on one node and reports back",
      },
    ],
  },
  {
    id: "41-02",
    moduleId: "41-kubernetes-for-go-developers",
    title: "Pods: The Smallest Unit You Deploy",
    slug: "pods-the-smallest-unit-you-deploy",
    explanationMarkdown: `# Pods: The Smallest Unit You Deploy

You write one billing service. You want a copy on a machine. You start the program, it dies, and now you must start it again by hand. A pod removes that manual step. A pod is the smallest unit Kubernetes deploys. One pod runs on one node. Kubernetes restarts, moves, and replaces pods for you.

A pod can hold more than one container. Containers in one pod share storage and network. Most pods hold one main container. This lesson uses one container. Extra containers are a later topic.

\`\`\`go
type Pod struct {
	Name      string
	Namespace string
	Image     string
	Port      int
}
\`\`\`

## What the four fields mean

\`Name\` is the pod name inside one namespace. A namespace is a named area that separates work. \`billing-api\` in \`prod\` and \`billing-api\` in \`staging\` are two different pods. The full address of a pod is namespace plus name.

\`Image\` is the container image. An image is a saved package of your program and its files. The image name below has a tag, \`1.4.2\`. A tag names one exact build. Always pin the tag. A missing tag means \`latest\`, and \`latest\` can change under you.

\`Port\` is the port the container listens on. A port is a numbered door for network traffic. Nothing reaches the container until traffic targets that port.

> **Gotcha:** a pod is not a machine and not a virtual machine. A pod is a small group of containers that share one network and one set of volumes. When people say "deploy to Kubernetes", they usually mean "run this as a pod".

## Why Kubernetes chose the pod

Containers start and die on their own. A disk fills. A process hangs. A node reboots. If the unit were just a container, another program would still need to track it. The pod gives the control plane one unit to place, restart, and delete.

Pods are also short lived by design. A pod gets a new address when it is recreated. You do not log in to a pod to fix it in place. You replace it with a new pod from the same spec. A spec is the written description of what to run.

## The practical rule

Put one main process in one pod. Give the pod a clear name, a namespace, a pinned image tag, and the one port it listens on. If a second program must start and stop with the first, that is the rare case for a second container in the same pod.`,
    exercise: `Your billing pod spec lives in a YAML file today. You want to see it as plain Go data before you write the printer.

1. Define a \`Pod\` struct with fields \`Name\`, \`Namespace\`, \`Image\`, and \`Port\`.
2. Build the billing pod: name \`billing-api\`, namespace \`prod\`, image \`registry.example.com/billing:1.4.2\`, port \`8080\`.
3. Print five lines with the keys \`name\`, \`namespace\`, \`container\`, \`image\`, and \`port\`. The container name is \`billing\`.

\`\`\`
Expected output:
name=billing-api
namespace=prod
container=billing
image=registry.example.com/billing:1.4.2
port=8080
\`\`\``,
    hints: [
      "A struct with four fields is enough here. Add the container name as a fixed string in the print step.",
      "Print each field on its own line with `fmt.Printf` and a `key=value` format.",
      "Print the port last with `fmt.Printf(\"port=%d\\n\", pod.Port)`.",
    ],
    keyTakeaway:
      "A pod is the smallest unit you deploy: one named group of containers in one namespace, on one node, started from a pinned image.",
    starterCode: `package main

import "fmt"

type Pod struct {
	Name      string
	Namespace string
	Image     string
	Port      int
}

func main() {
	pod := Pod{
		Name:      "billing-api",
		Namespace: "prod",
		Image:     "registry.example.com/billing:1.4.2",
		Port:      8080,
	}

	// TODO: print name, namespace, container, image, and port lines.
	fmt.Println(pod.Name)
}
`,
    solutionCode: `package main

import "fmt"

type Pod struct {
	Name      string
	Namespace string
	Image     string
	Port      int
}

func main() {
	pod := Pod{
		Name:      "billing-api",
		Namespace: "prod",
		Image:     "registry.example.com/billing:1.4.2",
		Port:      8080,
	}

	fmt.Printf("name=%s\\n", pod.Name)
	fmt.Printf("namespace=%s\\n", pod.Namespace)
	fmt.Println("container=billing")
	fmt.Printf("image=%s\\n", pod.Image)
	fmt.Printf("port=%d\\n", pod.Port)
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the pod name and namespace",
        type: "stdout_contains",
        expected: "name=billing-api",
      },
      {
        id: "t2",
        description: "Prints the pinned image and port",
        type: "stdout_contains",
        expected: "image=registry.example.com/billing:1.4.2",
      },
    ],
  },
  {
    id: "41-03",
    moduleId: "41-kubernetes-for-go-developers",
    title: "Writing a Pod Spec as Go Data",
    slug: "writing-a-pod-spec-as-go-data",
    explanationMarkdown: `# Writing a Pod Spec as Go Data

You apply pod YAML to a cluster with a command. The command sends text. The api-server reads the text and stores an object. The text is not the pod. The object the server stores is the pod. So a Go program can build the same object in structs and print the same text. That is this whole lesson.

YAML is a text format for nested data. Indentation shows nesting. Two spaces per level is the common style. A list item starts with a dash. The printer in this lesson writes that indent by hand. It does not need a YAML library.

\`\`\`yaml
apiVersion: v1
kind: Pod
metadata:
  name: billing-api
\`\`\`

## The struct shape mirrors the text

| YAML part | Go field |
| :--- | :--- |
| top level kind | \`Kind\` string |
| metadata name | \`Name\` in a \`Metadata\` struct |
| spec containers | \`Containers\` slice |
| each container port | \`ContainerPort\` int |

Nested structs match nested text. \`Metadata\` holds \`Name\` and \`Namespace\`. \`Spec\` holds \`Containers\`. Each \`Container\` holds \`Name\`, \`Image\`, and \`Ports\`. Each \`PortCfg\` holds one \`ContainerPort\`. The printer walks this shape top to bottom.

Field order in the output is fixed by the printer, not by the struct. That matters. Two pods with the same data must print the same text. If you print fields in map order, Go randomizes map order. Your output changes between runs. Print structs in a fixed order instead.

## How the printer writes each line

Write one \`fmt.Println\` or \`fmt.Printf\` call per line:

\`\`\`go
fmt.Println("spec:")
fmt.Println("  containers:")
fmt.Printf("    - name: %s\\n", c.Name)
\`\`\`

Count the spaces before each line. Level one has no indent. Level two has two spaces. Level three has four spaces. A list item at level three starts with four spaces, a dash, and a space. Its fields sit one level deeper, with six spaces.

> **Gotcha:** YAML reads a tab character as an error in indentation. Use spaces only. One tab in a pasted block can make a valid spec fail to load, with an error that points at the wrong line.

## Why build specs in code at all

Code can build a spec per environment, per customer, or per test case. A test can build a bad spec on purpose and check that your validator rejects it. Lesson 20 uses that idea. Hand written YAML stays fine for one fixed pod. The moment values change by input, Go data beats copied text.

## The practical rule

Model the text as nested structs, print lines in struct order, and indent with spaces only. If the printed text must match a file byte for byte, treat the printer as the spec and test its full output.`,
    exercise: `Your team stores the billing pod as YAML. You want a Go printer that writes the exact same file, so reviews can diff Go and YAML side by side.

1. Define \`Pod\`, \`Metadata\`, \`Spec\`, \`Container\`, and \`PortCfg\` structs.
2. Build the billing pod in \`prod\` with one container \`billing\`, image \`registry.example.com/billing:1.4.2\`, and port \`8080\`.
3. Write \`PrintYAML(p Pod)\` that prints the lines in the expected block, with two spaces per level and spaces only.

\`\`\`
Expected output:
apiVersion: v1
kind: Pod
metadata:
  name: billing-api
  namespace: prod
spec:
  containers:
    - name: billing
      image: registry.example.com/billing:1.4.2
      ports:
        - containerPort: 8080
\`\`\``,
    hints: [
      "Nest the structs to mirror the YAML: Pod holds Metadata and Spec, Spec holds a Containers slice.",
      "Print one line per Println call. The list item line is four spaces, a dash, a space, then `name:`.",
      "The last line is `fmt.Printf(\"        - containerPort: %d\\n\", port.ContainerPort)` with eight leading spaces.",
    ],
    keyTakeaway:
      "A pod spec is data first and text second: build it as nested Go structs, then print YAML lines in a fixed order with two spaces per level.",
    starterCode: `package main

import "fmt"

type Metadata struct {
	Name      string
	Namespace string
}

type PortCfg struct {
	ContainerPort int
}

type Container struct {
	Name  string
	Image string
	Ports []PortCfg
}

type Spec struct {
	Containers []Container
}

type Pod struct {
	Metadata Metadata
	Spec     Spec
}

func main() {
	pod := Pod{
		Metadata: Metadata{Name: "billing-api", Namespace: "prod"},
		Spec: Spec{Containers: []Container{
			{Name: "billing", Image: "registry.example.com/billing:1.4.2", Ports: []PortCfg{{ContainerPort: 8080}}},
		}},
	}

	// TODO: print the fixed YAML lines for this pod.
	fmt.Println(pod.Metadata.Name)
}
`,
    solutionCode: `package main

import "fmt"

type Metadata struct {
	Name      string
	Namespace string
}

type PortCfg struct {
	ContainerPort int
}

type Container struct {
	Name  string
	Image string
	Ports []PortCfg
}

type Spec struct {
	Containers []Container
}

type Pod struct {
	Metadata Metadata
	Spec     Spec
}

func PrintYAML(p Pod) {
	fmt.Println("apiVersion: v1")
	fmt.Println("kind: Pod")
	fmt.Println("metadata:")
	fmt.Printf("  name: %s\\n", p.Metadata.Name)
	fmt.Printf("  namespace: %s\\n", p.Metadata.Namespace)
	fmt.Println("spec:")
	fmt.Println("  containers:")
	for _, c := range p.Spec.Containers {
		fmt.Printf("    - name: %s\\n", c.Name)
		fmt.Printf("      image: %s\\n", c.Image)
		fmt.Println("      ports:")
		for _, port := range c.Ports {
			fmt.Printf("        - containerPort: %d\\n", port.ContainerPort)
		}
	}
}

func main() {
	pod := Pod{
		Metadata: Metadata{Name: "billing-api", Namespace: "prod"},
		Spec: Spec{Containers: []Container{
			{Name: "billing", Image: "registry.example.com/billing:1.4.2", Ports: []PortCfg{{ContainerPort: 8080}}},
		}},
	}
	PrintYAML(pod)
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the metadata block",
        type: "stdout_contains",
        expected: "namespace: prod",
      },
      {
        id: "t2",
        description: "Prints the container port line",
        type: "stdout_contains",
        expected: "- containerPort: 8080",
      },
    ],
  },
  {
    id: "41-04",
    moduleId: "41-kubernetes-for-go-developers",
    title: "Labels and Selectors",
    slug: "labels-and-selectors",
    explanationMarkdown: `# Labels and Selectors

A service must send traffic only to billing pods. It must not send billing traffic to the web frontend. Pod names change when pods restart. A fixed list of names goes stale in minutes. Labels solve this. A label is a key-value tag on an object, such as \`app=billing\`.

A selector is a query made of labels. A pod matches a selector when it has every label the selector asks for, with the same values. Extra labels on the pod do not break the match. This one rule drives services, deployments, and most of Kubernetes targeting.

| Pod | Labels | Selector app=billing, tier=api |
| :--- | :--- | :--- |
| billing-api-1 | app=billing, tier=api | match |
| billing-api-2 | app=billing, tier=worker | no-match |
| web-frontend | app=web, tier=api | no-match |

## How the matcher works

\`\`\`go
func Matches(labels, selector map[string]string) bool {
	for k, v := range selector {
		if labels[k] != v {
			return false
		}
	}
	return true
}
\`\`\`

Loop over the selector, not over the pod labels. Each selector entry must exist on the pod with the same value. A missing key reads as the empty string in Go. The empty string does not equal \`billing\`, so the pod fails. An empty selector matches every pod. That is correct behavior, and also a common footgun.

Notice what the matcher does not do. It does not check label order. Maps have no order you can rely on. It does not check extra pod labels. \`billing-api-1\` can carry \`version=1.4.2\` and still match.

## Why names are the wrong tool

Names identify one pod. Labels describe a group. The name \`billing-api\` names one copy. \`app=billing\` names every copy, including copies that do not exist yet. When a controller creates a replacement pod, it sets the same labels. The group heals without anyone editing a list.

This also splits work cleanly. The deployment owns pods with \`app=billing\`. The service selects pods with \`app=billing\`, \`tier=api\`. Two selectors can overlap on one pod. Each part of the system asks its own question.

> **Gotcha:** an empty selector matches everything in that namespace. A service with a missing selector can receive traffic meant for every pod nearby. Always check that your selector has at least the \`app\` label you expect.

## Naming labels well

Keep keys short and stable: \`app\`, \`tier\`, \`env\`. Values should not carry version numbers that change per pod, unless you select by version on purpose. A label is a promise that many objects share. If only one object has it, it is not a label. It is clutter.

## The practical rule

Select by labels, never by pod name lists. Make the selector the contract, stamp the same labels on every pod your controller creates, and treat an empty selector as a bug until proven otherwise.`,
    exercise: `The billing service sends traffic to pods labelled \`app=billing\` and \`tier=api\`. One of your pods is a worker. One belongs to the web frontend. You need to see which pods match before traffic moves.

1. Define a \`Pod\` struct with \`Name\` and \`Labels\` as a \`map[string]string\`.
2. Write \`Matches(labels, selector map[string]string) bool\`. It returns true only when every selector pair exists on the pod.
3. Print the selector line, then one match or no-match line per pod, in the order given.

\`\`\`
Expected output:
selector: app=billing,tier=api
billing-api-1: match
billing-api-2: no-match
web-frontend: no-match
\`\`\``,
    hints: [
      "Loop over the selector map. For each key, compare the pod label value with the selector value.",
      "A missing label reads as the empty string, so one comparison per selector entry is enough.",
      "The core check is `if labels[k] != v { return false }`, then return true after the loop.",
    ],
    keyTakeaway:
      "Labels tag objects with key-value pairs, and a selector matches when a pod carries every pair the selector asks for, plus any extras.",
    starterCode: `package main

import "fmt"

type Pod struct {
	Name   string
	Labels map[string]string
}

func Matches(labels, selector map[string]string) bool {
	// TODO: return false if any selector pair is missing or different.
	return true
}

func main() {
	selector := map[string]string{"app": "billing", "tier": "api"}
	pods := []Pod{
		{Name: "billing-api-1", Labels: map[string]string{"app": "billing", "tier": "api"}},
	}

	// TODO: print the selector line and one verdict line per pod.
	fmt.Println(selector)
	_ = pods
}
`,
    solutionCode: `package main

import "fmt"

type Pod struct {
	Name   string
	Labels map[string]string
}

func Matches(labels, selector map[string]string) bool {
	for k, v := range selector {
		if labels[k] != v {
			return false
		}
	}
	return true
}

func main() {
	selector := map[string]string{"app": "billing", "tier": "api"}
	pods := []Pod{
		{Name: "billing-api-1", Labels: map[string]string{"app": "billing", "tier": "api"}},
		{Name: "billing-api-2", Labels: map[string]string{"app": "billing", "tier": "worker"}},
		{Name: "web-frontend", Labels: map[string]string{"app": "web", "tier": "api"}},
	}

	fmt.Println("selector: app=billing,tier=api")
	for _, p := range pods {
		if Matches(p.Labels, selector) {
			fmt.Printf("%s: match\\n", p.Name)
		} else {
			fmt.Printf("%s: no-match\\n", p.Name)
		}
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Matches the api pod",
        type: "stdout_contains",
        expected: "billing-api-1: match",
      },
      {
        id: "t2",
        description: "Rejects the web pod",
        type: "stdout_contains",
        expected: "web-frontend: no-match",
      },
    ],
  },
  {
    id: "41-05",
    moduleId: "41-kubernetes-for-go-developers",
    title: "ReplicaSets: Keep N Copies Running",
    slug: "replicasets-keep-n-copies-running",
    explanationMarkdown: `# ReplicaSets: Keep N Copies Running

One billing pod dies on a Friday night. Requests fail until someone notices. You want three copies running at all times, and you want the count restored without a human. A ReplicaSet does exactly that. A ReplicaSet is an object that says: keep N copies of this pod template running.

A pod template is the spec stamped onto each copy. The ReplicaSet owns the pods it creates. It labels them so it can find them again. It counts the healthy ones. It compares the count with the desired count. Then it creates or deletes pods to close the gap.

| Term | Meaning |
| :--- | :--- |
| desired | copies you asked for |
| healthy | running copies that pass checks |
| failed | copies that are broken or dead |

## The count is the whole logic

\`\`\`go
if healthy < desired {
	// create (desired - healthy) pods
}
if healthy > desired {
	// delete (healthy - desired) pods
}
\`\`\`

There is no other logic in the basic loop. The controller recounts on every pass. A failed pod does not count as healthy. So one healthy pod plus one failed pod against a desired count of three means: delete the failed one, then create two replacements.

Deletion order matters more than people think. Delete failed pods first. Then delete the oldest healthy pods if you must shrink. Creating before deleting a failed pod is also fine. The count converges either way. What must not happen is counting a failed pod as healthy. Then the math says "all good" while a copy is dead.

> **Why it matters:** most "Kubernetes did not restart my pod" reports are a counting error. The pod is stuck in a failed state, the health check never passes, or the labels on the pod no longer match the selector. The ReplicaSet is not broken. Your inputs are.

## What a ReplicaSet does not do

A ReplicaSet does not know about versions. If you change the image, a ReplicaSet keeps running the old template on new copies. It also does not promise zero downtime during a change. It only promises a count. Version changes belong to Deployments, in the next lesson.

A ReplicaSet also does not upgrade pods in place. A pod spec is fixed at creation. To change a running pod, you delete it and let the controller create a new one from the template.

## The practical rule

Think in counts, not names. Desired minus healthy tells you how many to create. Healthy minus desired tells you how many to delete. Delete failed pods first, and never count a failed pod as healthy.`,
    exercise: `Your billing ReplicaSet wants 3 healthy copies. Right now \`billing-1\` and \`billing-2\` are healthy. \`billing-3\` failed. On-call wants the exact actions the controller will take.

1. Model pods as a slice of structs with \`Name\` and \`Healthy\` fields.
2. Count healthy and failed pods. Print the counts line.
3. Print a delete line for each failed pod. Then print create lines with the next free numbers until healthy reaches 3. Print the converged line last.

\`\`\`
Expected output:
desired=3 healthy=2 failed=1
delete billing-3 (failed)
create billing-4
healthy=3 desired=3 converged=true
\`\`\``,
    hints: [
      "Count in one pass. A pod is either healthy or failed in this model.",
      "Delete failed pods first, then create with numbers starting after the highest existing number.",
      "The create loop condition is `healthy < desired`. Add one create line per missing copy.",
    ],
    keyTakeaway:
      "A ReplicaSet keeps one count: create copies until healthy equals desired, delete extras and failed pods, and recount on the next pass.",
    starterCode: `package main

import "fmt"

type Pod struct {
	Name    string
	Healthy bool
}

func main() {
	desired := 3
	pods := []Pod{
		{Name: "billing-1", Healthy: true},
		{Name: "billing-2", Healthy: true},
		{Name: "billing-3", Healthy: false},
	}

	healthy, failed := 0, 0
	for _, p := range pods {
		if p.Healthy {
			healthy++
		} else {
			failed++
		}
	}

	// TODO: print the counts line, delete failed pods, create replacements.
	fmt.Printf("desired=%d healthy=%d failed=%d\\n", desired, healthy, failed)
}
`,
    solutionCode: `package main

import "fmt"

type Pod struct {
	Name    string
	Healthy bool
}

func main() {
	desired := 3
	pods := []Pod{
		{Name: "billing-1", Healthy: true},
		{Name: "billing-2", Healthy: true},
		{Name: "billing-3", Healthy: false},
	}

	healthy, failed := 0, 0
	next := 4
	for _, p := range pods {
		if p.Healthy {
			healthy++
		} else {
			failed++
		}
	}
	fmt.Printf("desired=%d healthy=%d failed=%d\\n", desired, healthy, failed)

	for _, p := range pods {
		if !p.Healthy {
			fmt.Printf("delete %s (failed)\\n", p.Name)
		}
	}
	for healthy < desired {
		fmt.Printf("create billing-%d\\n", next)
		next++
		healthy++
	}
	fmt.Printf("healthy=%d desired=%d converged=%t\\n", healthy, desired, healthy == desired)
}
`,
    tests: [
      {
        id: "t1",
        description: "Deletes the failed pod first",
        type: "stdout_contains",
        expected: "delete billing-3 (failed)",
      },
      {
        id: "t2",
        description: "Reports convergence at 3 healthy",
        type: "stdout_contains",
        expected: "healthy=3 desired=3 converged=true",
      },
    ],
  },
  {
    id: "41-06",
    moduleId: "41-kubernetes-for-go-developers",
    title: "Deployments: Rolling Updates and Rollback",
    slug: "deployments-rolling-updates-and-rollback",
    explanationMarkdown: `# Deployments: Rolling Updates and Rollback

You ship billing 1.4.3. The old version takes payments. The new version has a bug. You need two things: a way to move traffic to the new version without downtime, and a way back if the new version is bad. A Deployment gives you both. A Deployment owns ReplicaSets and swaps one for another in steps.

Each version gets its own ReplicaSet. The old ReplicaSet runs the old image. The new ReplicaSet runs the new image. A rollout is the sequence of creates and deletes that moves the count from old to new. Rollback runs that sequence in reverse, back to a previous ReplicaSet.

| Setting | Meaning |
| :--- | :--- |
| maxSurge=1 | at most one extra pod during the swap |
| maxUnavailable=0 | never drop below the desired count |

## How the steps are computed

\`\`\`go
newCount := 0
oldCount := 3
total := newCount + oldCount
\`\`\`

With maxSurge 1, the total may rise to desired plus one. With maxUnavailable 0, the total must not fall below desired. So the loop alternates: create one new pod (total 4), delete one old pod (total 3), create one new pod (total 4), and so on. Availability never drops. Cost is a short period with one extra pod.

Change the settings and the shape changes. maxUnavailable 1 with maxSurge 0 deletes first, then creates. The total dips to 2 for a moment. That is faster and cheaper. It also means one fewer pod serves traffic during the swap.

> **Why it matters:** a rollout that stalls usually has a broken new pod. The old ReplicaSet stays up because maxUnavailable protects it. That protection is the point. Do not "fix" a stalled rollout by deleting old pods by hand. Fix the new image first.

## What rollback actually does

Rollback is not a restore from backup. No data moves back. The Deployment scales the old ReplicaSet up and the new one down, using the same step rules. Traffic follows the pods that exist. If the new version wrote bad data, rollback does not undo the data. It only undoes the version.

Every rollout keeps its ReplicaSets until you delete them. That history is what makes rollback fast. There is nothing to rebuild or download beyond the old image, which your registry still holds.

## The practical rule

Set maxUnavailable to 0 when downtime is not acceptable, and accept one surge pod as the price. Watch a stalled rollout by fixing the new pods, not by forcing the old ones down. Treat rollback as a version switch, not a data undo.`,
    exercise: `Billing version \`v1\` runs 3 pods. Version \`v2\` must take over with maxSurge 1 and maxUnavailable 0. After the rollout, the new version misbehaves and you roll back to \`v1\`.

1. Track \`newCount\` and \`oldCount\`, both starting at 0 and 3.
2. Loop while the swap is not done. Create one new pod when the total is below desired plus surge. Delete one old pod when the new count has room to grow the total back up. Print each step with step number, action, name, and both counts.
3. Print the complete line. Then print the three rollback lines for \`billing-v1\`.

\`\`\`
Expected output:
step1 create billing-v2-1 new=1 old=3 total=4
step2 delete billing-v1-1 old=2 new=1 total=3
step3 create billing-v2-2 new=2 old=2 total=4
step4 delete billing-v1-2 old=1 new=2 total=3
step5 create billing-v2-3 new=3 old=1 total=4
step6 delete billing-v1-3 old=0 new=3 total=3
rollout complete: billing-v2 replicas=3
rollback target=billing-v1
scale billing-v1 up to 3
scale billing-v2 down to 0
status: rolled back to billing-v1
\`\`\``,
    hints: [
      "The loop alternates by total. Create when total is below 4, delete an old pod right after a create.",
      "Keep counters for created new pods and deleted old pods so names like billing-v2-2 stay sequential.",
      "After each action print `step%d %s %s new=%d old=%d total=%d` with the counts after the action.",
    ],
    keyTakeaway:
      "A Deployment swaps ReplicaSets in small steps bounded by maxSurge and maxUnavailable, and rollback runs the same steps back to the old ReplicaSet.",
    starterCode: `package main

import "fmt"

func main() {
	desired := 3
	maxSurge := 1
	newCount := 0
	oldCount := desired

	// TODO: loop create and delete steps until newCount is 3 and oldCount is 0.
	// TODO: print the rollout complete line and the rollback lines.
	fmt.Printf("desired=%d surge=%d new=%d old=%d\\n", desired, maxSurge, newCount, oldCount)
}
`,
    solutionCode: `package main

import "fmt"

func main() {
	desired := 3
	maxSurge := 1
	newCount := 0
	oldCount := desired
	step := 0
	created := 0
	deleted := 0

	for newCount < desired || oldCount > 0 {
		total := newCount + oldCount
		if total < desired+maxSurge && newCount < desired {
			created++
			newCount++
			step++
			fmt.Printf("step%d create billing-v2-%d new=%d old=%d total=%d\\n", step, created, newCount, oldCount, newCount+oldCount)
		} else {
			deleted++
			oldCount--
			step++
			fmt.Printf("step%d delete billing-v1-%d old=%d new=%d total=%d\\n", step, deleted, oldCount, newCount, newCount+oldCount)
		}
	}
	fmt.Printf("rollout complete: billing-v2 replicas=%d\\n", newCount)
	fmt.Println("rollback target=billing-v1")
	fmt.Println("scale billing-v1 up to 3")
	fmt.Println("scale billing-v2 down to 0")
	fmt.Println("status: rolled back to billing-v1")
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the first surge step",
        type: "stdout_contains",
        expected: "step1 create billing-v2-1 new=1 old=3 total=4",
      },
      {
        id: "t2",
        description: "Reports the rollback status",
        type: "stdout_contains",
        expected: "status: rolled back to billing-v1",
      },
    ],
  },
  {
    id: "41-07",
    moduleId: "41-kubernetes-for-go-developers",
    title: "Services: One Address for Many Pods",
    slug: "services-one-address-for-many-pods",
    explanationMarkdown: `# Services: One Address for Many Pods

Your billing pods restart and get new addresses all the time. The web frontend cannot keep up with a list of changing addresses. It needs one stable address that always reaches a healthy billing pod. A Service is that address. A Service is an object with one virtual IP and a selector. It forwards traffic from that IP to matching pods.

ClusterIP is the default Service type. ClusterIP means the address is reachable only inside the cluster. Nothing outside can call it directly. Callers inside the cluster use a fixed DNS name. DNS is the system that turns names into addresses.

| Field | Meaning |
| :--- | :--- |
| ClusterIP | the one virtual address |
| port | where callers connect to the Service |
| targetPort | where traffic lands on the pod |
| selector | which pods receive traffic |

## Port and targetPort are different doors

\`\`\`go
fmt.Printf("port=%d targetPort=%d\\n", svc.Port, svc.TargetPort)
\`\`\`

A caller connects to port 80 on the Service. The Service forwards to port 8080 on the pod. The two numbers do not need to match. This split lets you publish port 80 outside and keep the app on 8080 inside. It also lets you move an app from 8080 to 9090 by editing one field.

Endpoints are the computed list behind the Service. An endpoint is one pod address plus its port. The control plane rebuilds this list whenever pods change. The next lesson covers that list in detail.

## How the endpoint list is built

Filter pods by the selector. Keep only ready pods. Pair each pod IP with the targetPort. That is all. The Service object itself never lists pod names. If you print pod names from a Service, you printed a computed view, not stored state.

> **Gotcha:** a Service with a selector that matches nothing still exists and still holds its IP. Traffic to it goes nowhere. A timeout with no error anywhere usually means an empty endpoint list. Check the selector spelling first.

## What the Service does not do

A ClusterIP Service does not cross the cluster wall. External users cannot reach it. They reach an Ingress or a load balancer first, which then calls the Service. Lesson 19 covers ingress routing. The Service remains the stable inner address either way.

## The practical rule

Give every tier one Service with a clear selector. Publish the port callers use, set targetPort to the port your app listens on, and debug a dead Service by listing its endpoints before you touch anything else.`,
    exercise: `The web frontend calls billing at one stable address. Two billing pods are ready. One web pod and one billing pod are not ready. You need the Service line and its endpoint list.

1. Define a \`Pod\` struct with \`Name\`, \`IP\`, \`Labels\`, and \`Ready\`.
2. Define a \`Service\` struct with \`Name\`, \`IP\`, \`Port\`, \`TargetPort\`, and \`Selector\`.
3. Print the service line. Then print one endpoint line per pod that matches the selector and is ready. Print the endpoint count last.

\`\`\`
Expected output:
service billing ClusterIP=10.96.0.10 port=80 targetPort=8080
endpoint billing-api-1 10.244.1.11:8080
endpoint billing-api-2 10.244.1.12:8080
endpoints=2
\`\`\``,
    hints: [
      "Reuse the Matches idea from lesson 4. The endpoint list is pods that match and are ready.",
      "Pair the pod IP with TargetPort in the print: IP, a colon, then the Service target port.",
      "Keep a count variable and print it after the loop as `endpoints=%d`.",
    ],
    keyTakeaway:
      "A Service gives many pods one stable ClusterIP and port, and forwards to the ready pods that match its selector at targetPort.",
    starterCode: `package main

import "fmt"

type Pod struct {
	Name   string
	IP     string
	Labels map[string]string
	Ready  bool
}

type Service struct {
	Name       string
	IP         string
	Port       int
	TargetPort int
	Selector   map[string]string
}

func main() {
	svc := Service{Name: "billing", IP: "10.96.0.10", Port: 80, TargetPort: 8080, Selector: map[string]string{"app": "billing"}}
	pods := []Pod{
		{Name: "billing-api-1", IP: "10.244.1.11", Labels: map[string]string{"app": "billing"}, Ready: true},
	}

	// TODO: print the service line, then ready matching endpoints and the count.
	fmt.Println(svc.Name)
	_ = pods
}
`,
    solutionCode: `package main

import "fmt"

type Pod struct {
	Name   string
	IP     string
	Labels map[string]string
	Ready  bool
}

type Service struct {
	Name       string
	IP         string
	Port       int
	TargetPort int
	Selector   map[string]string
}

func Matches(labels, selector map[string]string) bool {
	for k, v := range selector {
		if labels[k] != v {
			return false
		}
	}
	return true
}

func main() {
	svc := Service{Name: "billing", IP: "10.96.0.10", Port: 80, TargetPort: 8080, Selector: map[string]string{"app": "billing"}}
	pods := []Pod{
		{Name: "billing-api-1", IP: "10.244.1.11", Labels: map[string]string{"app": "billing"}, Ready: true},
		{Name: "billing-api-2", IP: "10.244.1.12", Labels: map[string]string{"app": "billing"}, Ready: true},
		{Name: "billing-api-3", IP: "10.244.1.13", Labels: map[string]string{"app": "billing"}, Ready: false},
		{Name: "web-frontend", IP: "10.244.1.14", Labels: map[string]string{"app": "web"}, Ready: true},
	}

	fmt.Printf("service %s ClusterIP=%s port=%d targetPort=%d\\n", svc.Name, svc.IP, svc.Port, svc.TargetPort)
	count := 0
	for _, p := range pods {
		if Matches(p.Labels, svc.Selector) && p.Ready {
			fmt.Printf("endpoint %s %s:%d\\n", p.Name, p.IP, svc.TargetPort)
			count++
		}
	}
	fmt.Printf("endpoints=%d\\n", count)
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the service line",
        type: "stdout_contains",
        expected: "service billing ClusterIP=10.96.0.10 port=80 targetPort=8080",
      },
      {
        id: "t2",
        description: "Prints the endpoint count",
        type: "stdout_contains",
        expected: "endpoints=2",
      },
    ],
  },
  {
    id: "41-08",
    moduleId: "41-kubernetes-for-go-developers",
    title: "Endpoints: Which Pods Get Traffic",
    slug: "endpoints-which-pods-get-traffic",
    explanationMarkdown: `# Endpoints: Which Pods Get Traffic

Traffic hits a sick pod. The pod returns errors. The other two billing pods are fine. Why did traffic go to the sick one? Because the endpoint list still included it. Endpoints are the list of pod addresses behind a Service right now. A pod enters the list when it becomes ready. It leaves when it becomes not ready or dies.

Readiness is a signal from a probe. A probe is a small check the kubelet runs against your container. Lesson 10 covers probe types. This lesson only needs the result: ready or not ready. The endpoint controller watches readiness and rebuilds the list.

| Event | Effect on endpoints |
| :--- | :--- |
| pod becomes ready | address added |
| pod becomes not ready | address removed |
| pod deleted | address removed |

## Before and after one flip

\`\`\`go
before := endpoints(pods)
pods[1].Ready = false
after := endpoints(pods)
\`\`\`

Flip one boolean and the list changes. Nothing else moves. The Service IP stays the same. Callers notice nothing except that the sick pod stops receiving new calls. Existing connections to the sick pod still fail. Endpoints steer new traffic only.

This is why readiness and liveness are separate probes. Liveness decides restart. Readiness decides traffic. A pod can be alive but not ready, for example while it warms a cache. It stays out of the endpoint list until it can serve well.

> **Why it matters:** sending traffic to a warming pod produces slow first responses and random timeouts. Removing it from endpoints during warm-up is not a delay. It is the designed path.

## What you can observe

List endpoints for the Service and you see the current truth. If a pod is missing, ask why it is not ready. If a ready pod is missing, check the selector. If the list is empty, the Service exists but has nowhere to send traffic. Calls fail fast with connection refused or timeouts, depending on the caller.

Endpoint updates also explain flaky behavior during deploys. A new pod joins only after its first passing readiness check. The old pod leaves when it turns not ready or is deleted. Overlap is normal. A gap means readiness starts too late or ends too early.

## The practical rule

Debug traffic problems by reading the endpoint list first. Check readiness next. Then check the selector. The list is the answer the cluster actually uses, so make it match your intent before you blame the app.`,
    exercise: `Three billing pods serve traffic. \`billing-api-2\` starts failing its readiness check. You need to see the endpoint list before and after the flip.

1. Define a \`Pod\` struct with \`Name\`, \`IP\`, and \`Ready\`.
2. Write \`Endpoints(pods []Pod) []string\` returning \`name ip\` strings for ready pods only, in slice order.
3. Print \`before:\` and the list. Set the second pod not ready. Print \`after:\` and the new list. Print one line per endpoint with two leading spaces.

\`\`\`
Expected output:
before:
  billing-api-1 10.244.1.11
  billing-api-2 10.244.1.12
  billing-api-3 10.244.1.13
after:
  billing-api-1 10.244.1.11
  billing-api-3 10.244.1.13
\`\`\``,
    hints: [
      "Write one helper that filters ready pods. Call it twice, once before the flip and once after.",
      "Format each entry as name, space, IP. Print with two leading spaces.",
      "The flip is one line: `pods[1].Ready = false` between the two prints.",
    ],
    keyTakeaway:
      "Endpoints are the live list of ready pod addresses behind a Service: ready pods join, not-ready pods leave, and only new traffic follows the change.",
    starterCode: `package main

import "fmt"

type Pod struct {
	Name  string
	IP    string
	Ready bool
}

func Endpoints(pods []Pod) []string {
	// TODO: return "name ip" for each ready pod, in order.
	return nil
}

func main() {
	pods := []Pod{
		{Name: "billing-api-1", IP: "10.244.1.11", Ready: true},
		{Name: "billing-api-2", IP: "10.244.1.12", Ready: true},
		{Name: "billing-api-3", IP: "10.244.1.13", Ready: true},
	}

	// TODO: print before list, flip pods[1] to not ready, print after list.
	_ = pods
	fmt.Println("before:")
}
`,
    solutionCode: `package main

import "fmt"

type Pod struct {
	Name  string
	IP    string
	Ready bool
}

func Endpoints(pods []Pod) []string {
	var out []string
	for _, p := range pods {
		if p.Ready {
			out = append(out, p.Name+" "+p.IP)
		}
	}
	return out
}

func main() {
	pods := []Pod{
		{Name: "billing-api-1", IP: "10.244.1.11", Ready: true},
		{Name: "billing-api-2", IP: "10.244.1.12", Ready: true},
		{Name: "billing-api-3", IP: "10.244.1.13", Ready: true},
	}

	fmt.Println("before:")
	for _, e := range Endpoints(pods) {
		fmt.Printf("  %s\\n", e)
	}

	pods[1].Ready = false

	fmt.Println("after:")
	for _, e := range Endpoints(pods) {
		fmt.Printf("  %s\\n", e)
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the before list with three endpoints",
        type: "stdout_contains",
        expected: "billing-api-2 10.244.1.12",
      },
      {
        id: "t2",
        description: "Prints the after list headed by the third pod line",
        type: "stdout_contains",
        expected: "billing-api-3 10.244.1.13",
      },
    ],
  },
  {
    id: "41-09",
    moduleId: "41-kubernetes-for-go-developers",
    title: "ConfigMaps and Secrets as Files and Env",
    slug: "configmaps-and-secrets-as-files-and-env",
    explanationMarkdown: `# ConfigMaps and Secrets as Files and Env

Your billing app reads its port from a config file. Staging needs port 9090. Prod needs 8080. You do not want two images. You want one image plus settings that change per environment. A ConfigMap holds plain settings. A Secret holds sensitive settings, such as passwords. Both can reach your pod as environment variables or as files.

An environment variable is a named value in the process environment. \`PORT=8080\` is one. A volume mount writes the data into the container filesystem at a path. Same data, two delivery styles. Most apps read env vars for simple values and files for large or structured config.

| Kind | Holds | Shown here as |
| :--- | :--- | :--- |
| ConfigMap | plain settings | env vars and a file mount |
| Secret | passwords and keys | env vars, base64 stored |

## How values travel

\`\`\`go
encoded := base64.StdEncoding.EncodeToString([]byte(secret))
\`\`\`

The ConfigMap stores keys and values in a map. The pod spec names each key it wants as an env var, or mounts the whole map as files. A mounted file name is the key. A mounted file body is the value. Your app reads a file path instead of an environment variable. Nothing else changes.

Secrets travel the same way, with one difference. The stored value is base64 encoded. Base64 turns bytes into text letters. It is an encoding, not encryption. Anyone who can read the Secret can decode it in one step. Real secrecy comes from access control on the api-server, not from base64.

> **Gotcha:** printing a Secret value in logs is still a leak, base64 or not. The encoded form decodes instantly. Treat the encoded string as the password itself. This lesson prints base64 on purpose, to show the stored form, because the exercise is local and the password is fake.

## Env versus file

Env vars are easy to read and show up in process listings. Files suit config that the app reloads, such as \`config.yaml\`. A mounted file update needs no pod restart in some setups, while an env var change always needs one. Pick per key, not per pod. \`PORT\` wants env. A large YAML body wants a file.

Both kinds live in a namespace. A pod can only mount objects from its own namespace. A staging pod cannot read the prod Secret by name. That boundary is a safety feature, not a bug.

## The practical rule

Keep settings out of the image. Put plain values in a ConfigMap, sensitive values in a Secret, and deliver each key as env or file by how the app reads it. Never treat base64 as protection.`,
    exercise: `Billing needs \`PORT\` and \`LOG_LEVEL\` from its ConfigMap. It also needs a database password from a Secret. You need to see the exact env lines, the stored form of the password, and the file mounts.

1. Define \`ConfigMap\` and \`Secret\` structs. Each holds a \`Name\` and a \`Data\` map.
2. Print env lines for \`PORT=8080\` and \`LOG_LEVEL=info\`, each marked as from ConfigMap \`billing-config\`.
3. Encode the password \`s3cret!\` with \`encoding/base64\`. Print its env line marked as from Secret \`billing-secrets\`.
4. Print two mount lines: \`config.yaml\` as a file and \`db-password\` as a file.

\`\`\`
Expected output:
env PORT=8080 (from ConfigMap billing-config)
env LOG_LEVEL=info (from ConfigMap billing-config)
env DB_PASSWORD=czNjcmV0IQ== (from Secret billing-secrets, base64)
mount /etc/billing/config.yaml from ConfigMap billing-config
mount /etc/billing/db-password from Secret billing-secrets
\`\`\``,
    hints: [
      "Config values are plain strings in a map. Print the two keys you know the app needs, in this order.",
      "Encode with `base64.StdEncoding.EncodeToString`. It takes bytes and returns a string.",
      "The password line is `fmt.Printf(\"env DB_PASSWORD=%s (from Secret %s, base64)\\n\", encoded, secret.Name)`.",
    ],
    keyTakeaway:
      "ConfigMaps hold plain settings and Secrets hold sensitive ones, both delivered as env vars or mounted files, and a Secret value is base64 text, not encryption.",
    starterCode: `package main

import (
	"encoding/base64"
	"fmt"
)

type ConfigMap struct {
	Name string
	Data map[string]string
}

type Secret struct {
	Name string
	Data map[string]string
}

func main() {
	cfg := ConfigMap{Name: "billing-config", Data: map[string]string{"PORT": "8080", "LOG_LEVEL": "info"}}
	secret := Secret{Name: "billing-secrets", Data: map[string]string{"DB_PASSWORD": "s3cret!"}}

	// TODO: print env lines, the base64 password line, and the mount lines.
	fmt.Println(cfg.Name)
	_ = secret
	_ = base64.StdEncoding
}
`,
    solutionCode: `package main

import (
	"encoding/base64"
	"fmt"
)

type ConfigMap struct {
	Name string
	Data map[string]string
}

type Secret struct {
	Name string
	Data map[string]string
}

func main() {
	cfg := ConfigMap{Name: "billing-config", Data: map[string]string{"PORT": "8080", "LOG_LEVEL": "info"}}
	secret := Secret{Name: "billing-secrets", Data: map[string]string{"DB_PASSWORD": "s3cret!"}}

	fmt.Printf("env PORT=%s (from ConfigMap %s)\\n", cfg.Data["PORT"], cfg.Name)
	fmt.Printf("env LOG_LEVEL=%s (from ConfigMap %s)\\n", cfg.Data["LOG_LEVEL"], cfg.Name)
	encoded := base64.StdEncoding.EncodeToString([]byte(secret.Data["DB_PASSWORD"]))
	fmt.Printf("env DB_PASSWORD=%s (from Secret %s, base64)\\n", encoded, secret.Name)
	fmt.Printf("mount /etc/billing/config.yaml from ConfigMap %s\\n", cfg.Name)
	fmt.Printf("mount /etc/billing/db-password from Secret %s\\n", secret.Name)
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the PORT env line",
        type: "stdout_contains",
        expected: "env PORT=8080 (from ConfigMap billing-config)",
      },
      {
        id: "t2",
        description: "Prints the base64 password line",
        type: "stdout_contains",
        expected: "DB_PASSWORD=czNjcmV0IQ==",
      },
    ],
  },
  {
    id: "41-10",
    moduleId: "41-kubernetes-for-go-developers",
    title: "Probes: Liveness, Readiness, Startup",
    slug: "probes-liveness-readiness-startup",
    explanationMarkdown: `# Probes: Liveness, Readiness, Startup

Your billing process stops answering requests. The pod still runs. Traffic still arrives. Errors pile up. Kubernetes cannot fix what it cannot see. A probe is the check that makes container health visible to the cluster. The kubelet runs the probe on a schedule and acts on the result.

There are three probe kinds because there are three different questions. Can this process stay alive? Can it serve traffic now? Is it done starting? One check cannot answer all three well.

| Probe | Question it answers | Action on repeated failure |
| :--- | :--- | :--- |
| liveness | is the process stuck? | restart the container |
| readiness | can it serve now? | remove from endpoints |
| startup | has it finished starting? | block the other probes |

## Period and failureThreshold

\`\`\`go
type Probe struct {
	PeriodSeconds      int
	FailureThreshold   int
	SuccessThreshold   int
}
\`\`\`

\`PeriodSeconds\` is how often the check runs. \`FailureThreshold\` is how many failures in a row trigger the action. A single failure usually means nothing. A network blip fails once. Three failures in a row at ten second intervals means about thirty seconds of trouble. The threshold turns noise into a decision.

Success resets the failure streak. One pass between failures starts the count again at zero. Without that reset, three unrelated failures across a week would restart a healthy container.

## What each failure does

A liveness failure restarts the container inside the same pod. The pod keeps its name and address. A readiness failure only removes the pod from endpoints. The container keeps running and keeps being checked. A startup failure blocks the other two probes. Until startup passes, liveness failures do not restart the container. That protection exists for slow starting apps, such as ones that load a large model or warm a cache.

> **Gotcha:** a liveness probe that checks a downstream dependency can restart a healthy container at the worst moment. If the database is down, every pod fails liveness and restarts in a loop. Liveness should test the process itself. Readiness is the place for dependency checks.

## The practical rule

Use startup for slow boots, liveness for a stuck process, and readiness for "not yet, but soon". Set the period and threshold so the action fires after real trouble, around tens of seconds, not after one blip.`,
    exercise: `Billing hangs. You simulate probe results as a fixed list of booleans. Liveness fails three times in a row. Readiness fails once. Startup has not passed yet.

1. Define a \`Probe\` struct with \`PeriodSeconds\` and \`FailureThreshold\` for each kind.
2. Print one config line per probe.
3. Loop over the liveness results \`true, true, false, false, false\`. Track the failure streak. Print ok on a pass, a fail count on a failure, and the restart action when the streak hits the threshold.
4. Print the readiness removal line and the startup block line.

\`\`\`
Expected output:
liveness period=10s failureThreshold=3
readiness period=5s failureThreshold=1
startup period=5s failureThreshold=30
probe liveness: ok
probe liveness: ok
probe liveness: fail 1/3
probe liveness: fail 2/3
probe liveness: fail 3/3 -> restart container
probe readiness: fail -> remove from endpoints
probe startup: not ready -> block liveness and readiness
\`\`\``,
    hints: [
      "Track a streak counter. A pass prints ok and resets the counter to zero.",
      "On a failure, add one to the streak and check it against FailureThreshold.",
      "The restart line format is `probe liveness: fail %d/%d -> restart container` with streak and threshold.",
    ],
    keyTakeaway:
      "Liveness restarts a stuck container, readiness removes a pod from endpoints, and startup shields slow starters, each after a counted streak of failures.",
    starterCode: `package main

import "fmt"

type Probe struct {
	PeriodSeconds    int
	FailureThreshold int
}

func main() {
	liveness := Probe{PeriodSeconds: 10, FailureThreshold: 3}
	readiness := Probe{PeriodSeconds: 5, FailureThreshold: 1}
	startup := Probe{PeriodSeconds: 5, FailureThreshold: 30}
	results := []bool{true, true, false, false, false}

	// TODO: print config lines, walk results with a streak counter, print actions.
	fmt.Printf("liveness period=%ds failureThreshold=%d\\n", liveness.PeriodSeconds, liveness.FailureThreshold)
	_ = readiness
	_ = startup
	_ = results
}
`,
    solutionCode: `package main

import "fmt"

type Probe struct {
	PeriodSeconds    int
	FailureThreshold int
}

func main() {
	liveness := Probe{PeriodSeconds: 10, FailureThreshold: 3}
	readiness := Probe{PeriodSeconds: 5, FailureThreshold: 1}
	startup := Probe{PeriodSeconds: 5, FailureThreshold: 30}
	results := []bool{true, true, false, false, false}

	fmt.Printf("liveness period=%ds failureThreshold=%d\\n", liveness.PeriodSeconds, liveness.FailureThreshold)
	fmt.Printf("readiness period=%ds failureThreshold=%d\\n", readiness.PeriodSeconds, readiness.FailureThreshold)
	fmt.Printf("startup period=%ds failureThreshold=%d\\n", startup.PeriodSeconds, startup.FailureThreshold)

	streak := 0
	for _, ok := range results {
		if ok {
			streak = 0
			fmt.Println("probe liveness: ok")
			continue
		}
		streak++
		if streak >= liveness.FailureThreshold {
			fmt.Printf("probe liveness: fail %d/%d -> restart container\\n", streak, liveness.FailureThreshold)
		} else {
			fmt.Printf("probe liveness: fail %d/%d\\n", streak, liveness.FailureThreshold)
		}
	}
	fmt.Println("probe readiness: fail -> remove from endpoints")
	fmt.Println("probe startup: not ready -> block liveness and readiness")
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the restart action at threshold",
        type: "stdout_contains",
        expected: "probe liveness: fail 3/3 -> restart container",
      },
      {
        id: "t2",
        description: "Prints the readiness action",
        type: "stdout_contains",
        expected: "probe readiness: fail -> remove from endpoints",
      },
    ],
  },
  {
    id: "41-11",
    moduleId: "41-kubernetes-for-go-developers",
    title: "Resource Requests and Limits",
    slug: "resource-requests-and-limits",
    explanationMarkdown: `# Resource Requests and Limits

You pack twelve billing pods onto one node. Payment traffic spikes. Every pod goes slow at once. The node has no spare CPU. Nothing was reserved, so nothing had priority. Requests and limits fix this. A request is the amount of CPU or memory a pod is guaranteed. A limit is the most it may use.

CPU is measured in millicores. One core equals 1000m. A request of 250m is a quarter core. Memory is measured in mebibytes here, written Mi. One MiB is 1024 KiB in binary terms via the Mi suffix. The exact byte count matters less than the habit: add requests with integers, compare with integers.

| Term | Unit in this lesson | Meaning |
| :--- | :--- | :--- |
| request | milli-CPU and MiB | guaranteed share |
| limit | milli-CPU and MiB | hard ceiling |
| capacity | milli-CPU and MiB | what the node owns |

## The math is addition and comparison

\`\`\`go
totalCPU := 250 + 500 + 250 // 1000m
fits := used + totalCPU <= capacity
\`\`\`

The scheduler adds the requests of pods already on a node. It adds your pod request. If the sum passes capacity, the pod does not fit there. Limits play no part in placement math. A pod with a huge limit and a tiny request still fits easily, then bursts until the limit bites.

Limits bite differently per resource. A CPU limit throttles the process. It runs slower, but it keeps running. A memory limit kills the process when it passes the ceiling. The pod restarts. That restart looks like a random crash until you read the limit.

> **Why it matters:** set requests too low and the scheduler overpacks the node. Set them honestly and placement is predictable. Set no requests at all and your pod is treated as zero. Zero always fits. Zero also loses every fight for CPU.

## Requests, limits, and bursts

A common shape is request 250m, limit 500m. Normal traffic uses the guaranteed quarter core. A spike borrows up to half a core if the node has spare capacity. Node spare capacity means total requests below capacity. Limits stop one pod from eating the whole node during a spike.

Memory wants a tighter hand. Give memory headroom above steady use, because passing the limit kills the process. CPU can ride closer to the limit, because passing it only slows the process.

## The practical rule

Always set requests. They are your placement contract. Set CPU limits to about twice the request. Set memory limits with real headroom, and watch restarts after you lower them, because a killed pod and a crashed pod look alike in logs.`,
    exercise: `A node has 4000m CPU and 4096Mi memory. Other pods already request 2000m and 2048Mi. Your pod has three containers. You need the per-container lines, the totals, and the fit verdict.

1. Define a \`Container\` struct with \`Name\`, \`RequestCPU\`, \`LimitCPU\`, \`RequestMem\`, and \`LimitMem\`.
2. Print one line per container with request and limit for CPU and memory.
3. Sum the requests. Add your sums to the existing use. Print the cpu and mem lines with used, capacity, and fits.
4. Print the final verdict line.

\`\`\`
Expected output:
container billing requestCPU=250m limitCPU=500m requestMem=256Mi limitMem=512Mi
container worker requestCPU=500m limitCPU=1000m requestMem=512Mi limitMem=1024Mi
container cache requestCPU=250m limitCPU=500m requestMem=256Mi limitMem=512Mi
requests totalCPU=1000m totalMem=1024Mi
node cpu: used=3000m capacity=4000m fits=true
node mem: used=3072Mi capacity=4096Mi fits=true
verdict: pod fits on node
\`\`\``,
    hints: [
      "Sum requests in the same loop that prints container lines. Keep two int totals.",
      "Used equals existing use plus your total. Compare with `<=` against capacity.",
      "The cpu line is `fmt.Printf(\"node cpu: used=%dm capacity=%dm fits=%t\\n\", usedCPU, capCPU, fitsCPU)`.",
    ],
    keyTakeaway:
      "Requests are the guaranteed share the scheduler sums for placement, limits are ceilings that throttle CPU and kill on memory, and milli-CPU plus MiB make the math integer-clean.",
    starterCode: `package main

import "fmt"

type Container struct {
	Name       string
	RequestCPU int
	LimitCPU   int
	RequestMem int
	LimitMem   int
}

func main() {
	containers := []Container{
		{Name: "billing", RequestCPU: 250, LimitCPU: 500, RequestMem: 256, LimitMem: 512},
	}
	capCPU, capMem := 4000, 4096
	usedCPU, usedMem := 2000, 2048

	// TODO: print container lines, totals, node fit lines, and the verdict.
	fmt.Println(containers[0].Name)
	_, _ = capCPU, capMem
	_, _ = usedCPU, usedMem
}
`,
    solutionCode: `package main

import "fmt"

type Container struct {
	Name       string
	RequestCPU int
	LimitCPU   int
	RequestMem int
	LimitMem   int
}

func main() {
	containers := []Container{
		{Name: "billing", RequestCPU: 250, LimitCPU: 500, RequestMem: 256, LimitMem: 512},
		{Name: "worker", RequestCPU: 500, LimitCPU: 1000, RequestMem: 512, LimitMem: 1024},
		{Name: "cache", RequestCPU: 250, LimitCPU: 500, RequestMem: 256, LimitMem: 512},
	}
	capCPU, capMem := 4000, 4096
	usedCPU, usedMem := 2000, 2048

	totalCPU, totalMem := 0, 0
	for _, c := range containers {
		fmt.Printf("container %s requestCPU=%dm limitCPU=%dm requestMem=%dMi limitMem=%dMi\\n", c.Name, c.RequestCPU, c.LimitCPU, c.RequestMem, c.LimitMem)
		totalCPU += c.RequestCPU
		totalMem += c.RequestMem
	}
	fmt.Printf("requests totalCPU=%dm totalMem=%dMi\\n", totalCPU, totalMem)

	usedCPU += totalCPU
	usedMem += totalMem
	fitsCPU := usedCPU <= capCPU
	fitsMem := usedMem <= capMem
	fmt.Printf("node cpu: used=%dm capacity=%dm fits=%t\\n", usedCPU, capCPU, fitsCPU)
	fmt.Printf("node mem: used=%dMi capacity=%dMi fits=%t\\n", usedMem, capMem, fitsMem)
	if fitsCPU && fitsMem {
		fmt.Println("verdict: pod fits on node")
	} else {
		fmt.Println("verdict: pod does not fit on node")
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the summed requests",
        type: "stdout_contains",
        expected: "requests totalCPU=1000m totalMem=1024Mi",
      },
      {
        id: "t2",
        description: "Prints the fit verdict",
        type: "stdout_contains",
        expected: "verdict: pod fits on node",
      },
    ],
  },
  {
    id: "41-12",
    moduleId: "41-kubernetes-for-go-developers",
    title: "Namespaces: Separate Work in One Cluster",
    slug: "namespaces-separate-work-in-one-cluster",
    explanationMarkdown: `# Namespaces: Separate Work in One Cluster

Staging and prod share one cluster to save money. A staging test deletes prod data. Names collide. Nobody can tell which billing pod caused the alert. A namespace separates this mess. A namespace is a named area inside one cluster. Most objects live in exactly one namespace.

The full name of a namespaced object is \`namespace/name\`. \`prod/billing-api\` and \`staging/billing-api\` are different objects with the same short name. Lookups always carry the namespace. A lookup with the wrong namespace finds nothing, even though the object exists nearby.

| Scope | Examples | Needs a namespace |
| :--- | :--- | :--- |
| namespaced | Pod, Service, ConfigMap | yes |
| cluster | Node, ClusterRole | no |

## Why separation by namespace helps

\`\`\`go
key := pod.Namespace + "/" + pod.Name
\`\`\`

Permissions attach to namespaces. You can grant a team access to \`staging\` and deny \`prod\`. Resource quotas attach too, so staging cannot eat the whole cluster. A quota is a cap on total requests inside one namespace.

DNS names include the namespace. \`billing.prod\` and \`billing.staging\` resolve to different Services. That is why the same app code works in both places. The name the app calls stays short, and the namespace fills in the rest.

## What namespaces do not do

A namespace is not a machine. Pods from two namespaces can land on the same node. A namespace is a management boundary, not a security wall with hard isolation. Network rules add real separation when you need it. Treat namespace access as a strong guardrail, not as proof of isolation.

Cluster scoped objects ignore namespaces. A node belongs to the whole cluster. A ClusterRole grants rights across all namespaces. If an object has no namespace field in your model, that is the tell. Scope is a property of the kind.

> **Gotcha:** a Pod created with no namespace lands in \`default\`. Teams then debug prod by looking at staging. Always set the namespace in the spec, and fail review when it is missing.

## The practical rule

Name every object as namespace plus name. Put each environment in its own namespace. Keep cluster scoped objects few and obvious, and never assume a missing namespace means "everywhere". It means "default", which is where bugs hide.`,
    exercise: `Prod and staging each run a billing pod. Prod also has a ConfigMap. The cluster has one ClusterRole. You need the scoped list and two lookups that prove namespaces separate identical names.

1. Define an \`Object\` struct with \`Kind\`, \`Name\`, \`Namespace\`, and \`Scope\` fields.
2. Print one line per object as \`namespace/name kind=X scope=Y\`. Use \`cluster\` as the namespace for the cluster scoped object.
3. Print a lookup line for \`prod/billing-api\` and one for \`staging/billing-api\`, both found. Print lines in the order given.

\`\`\`
Expected output:
prod/billing-api kind=Pod scope=namespaced
prod/billing-config kind=ConfigMap scope=namespaced
staging/billing-api kind=Pod scope=namespaced
cluster/cluster-admin kind=ClusterRole scope=cluster
lookup prod/billing-api -> found kind=Pod
lookup staging/billing-api -> found kind=Pod
\`\`\``,
    hints: [
      "Build a map keyed by namespace plus slash plus name for the lookups. The list print uses slice order.",
      "For the cluster scoped row, store the string cluster in the namespace field for printing.",
      "The lookup line format is `lookup %s/%s -> found kind=%s` with namespace, name, and kind.",
    ],
    keyTakeaway:
      "A namespace is a named area in one cluster: most objects are addressed as namespace/name, cluster scoped kinds stand outside, and a missing namespace means default.",
    starterCode: `package main

import "fmt"

type Object struct {
	Kind      string
	Name      string
	Namespace string
	Scope     string
}

func main() {
	objects := []Object{
		{Kind: "Pod", Name: "billing-api", Namespace: "prod", Scope: "namespaced"},
	}

	// TODO: print one scoped line per object, then the two lookup lines.
	fmt.Println(objects[0].Kind)
}
`,
    solutionCode: `package main

import "fmt"

type Object struct {
	Kind      string
	Name      string
	Namespace string
	Scope     string
}

func main() {
	objects := []Object{
		{Kind: "Pod", Name: "billing-api", Namespace: "prod", Scope: "namespaced"},
		{Kind: "ConfigMap", Name: "billing-config", Namespace: "prod", Scope: "namespaced"},
		{Kind: "Pod", Name: "billing-api", Namespace: "staging", Scope: "namespaced"},
		{Kind: "ClusterRole", Name: "cluster-admin", Namespace: "cluster", Scope: "cluster"},
	}

	for _, o := range objects {
		fmt.Printf("%s/%s kind=%s scope=%s\\n", o.Namespace, o.Name, o.Kind, o.Scope)
	}

	store := map[string]Object{}
	for _, o := range objects {
		store[o.Namespace+"/"+o.Name] = o
	}
	for _, key := range []string{"prod/billing-api", "staging/billing-api"} {
		o, ok := store[key]
		if ok {
			fmt.Printf("lookup %s -> found kind=%s\\n", key, o.Kind)
		} else {
			fmt.Printf("lookup %s -> not found\\n", key)
		}
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the cluster scoped row",
        type: "stdout_contains",
        expected: "cluster/cluster-admin kind=ClusterRole scope=cluster",
      },
      {
        id: "t2",
        description: "Prints the staging lookup",
        type: "stdout_contains",
        expected: "lookup staging/billing-api -> found kind=Pod",
      },
    ],
  },
  {
    id: "41-13",
    moduleId: "41-kubernetes-for-go-developers",
    title: "The Scheduler's Job: Scoring Nodes",
    slug: "the-schedulers-job-scoring-nodes",
    explanationMarkdown: `# The Scheduler's Job: Scoring Nodes

A new billing pod has no node. Three nodes exist. One is nearly full. One is empty. One cannot fit the pod at all. The scheduler picks the node. The scheduler is the control plane part that binds each unscheduled pod to one node. Binding means recording the choice in the api-server. After binding, a kubelet starts the pod.

The scheduler works in two passes. First it filters. A node that cannot fit the pod request is out. A node with a blocking taint is out. Lesson 14 covers taints. Then it scores the survivors. The highest score wins. Ties break by list order in this model.

| Pass | Question | Result |
| :--- | :--- | :--- |
| filter | can this node take the pod? | in or out |
| score | how good is this node? | a number per node |
| bind | record the winner | pod assigned |

## Score means free room here

\`\`\`go
free := node.CapacityCPU - node.AllocatedCPU
score := free - pod.RequestCPU
\`\`\`

This lesson defines score as free CPU after placement. More free room after the pod lands means a higher score. A node with five hundred milli free and a pod needing five hundred scores zero. It fits, but it wins nothing if another node scores higher. A negative score means the pod does not fit. Negative nodes are filtered out before scoring matters.

Real schedulers score on many signals. CPU balance, memory balance, pod spread, and disk use all count. The principle stays the same. Filter out the impossible. Rank the rest. Bind the winner. Your model keeps one signal so the math stays readable.

> **Why it matters:** most "pod pending" cases are filter failures, not scoring ties. The pod requests more than any node has free, or every node carries a taint the pod will not tolerate. Read the filter reasons before you tune scores.

## Why the scheduler runs in a loop

Pods arrive in bursts. Each placement changes free room for the next pod. The scheduler binds one pod, updates its view, then handles the next. Our deterministic model places one pod. The loop shape is the same with one iteration.

Determinism matters for tests. Same nodes, same pod, same winner, every run. A random tie break would make the exercise output change between runs. Real clusters accept that. Teaching code must not.

## The practical rule

Debug placement in order: filter first, score second. If no node survives the filter, fix requests, taints, or capacity. Only when several nodes survive does the score decide, and then the emptiest suitable node usually wins.`,
    exercise: `A billing pod requests 500m CPU. Three nodes hold different amounts of allocated CPU. Compute free room and score per node, then pick the winner.

1. Define \`Node\` with \`Name\`, \`CapacityCPU\`, and \`AllocatedCPU\`. The pod request is 500.
2. For each node, compute free CPU and score as free minus request. Print free, score, and a fits flag.
3. Track the best fitting node by score. Print the winner line last.

\`\`\`
Expected output:
node-a free=1500m score=1000 fits=true
node-b free=3000m score=2500 fits=true
node-c free=200m score=-300 fits=false
winner=node-b
\`\`\``,
    hints: [
      "Free room is capacity minus allocated. Score is free minus the pod request of 500.",
      "A node fits when free is at least the request. Only fitting nodes can win.",
      "Track the winner inside the loop: replace it when a fitting score beats the current best.",
    ],
    keyTakeaway:
      "The scheduler filters out nodes that cannot fit the pod, scores the rest by room left after placement, and binds the pod to the highest scoring node.",
    starterCode: `package main

import "fmt"

type Node struct {
	Name         string
	CapacityCPU  int
	AllocatedCPU int
}

func main() {
	request := 500
	nodes := []Node{
		{Name: "node-a", CapacityCPU: 4000, AllocatedCPU: 2500},
		{Name: "node-b", CapacityCPU: 4000, AllocatedCPU: 1000},
		{Name: "node-c", CapacityCPU: 2000, AllocatedCPU: 1800},
	}

	// TODO: print free and score per node, then the winner.
	fmt.Println(request)
	_ = nodes
}
`,
    solutionCode: `package main

import "fmt"

type Node struct {
	Name         string
	CapacityCPU  int
	AllocatedCPU int
}

func main() {
	request := 500
	nodes := []Node{
		{Name: "node-a", CapacityCPU: 4000, AllocatedCPU: 2500},
		{Name: "node-b", CapacityCPU: 4000, AllocatedCPU: 1000},
		{Name: "node-c", CapacityCPU: 2000, AllocatedCPU: 1800},
	}

	winner := ""
	best := 0
	first := true
	for _, n := range nodes {
		free := n.CapacityCPU - n.AllocatedCPU
		score := free - request
		fits := free >= request
		fmt.Printf("%s free=%dm score=%d fits=%t\\n", n.Name, free, score, fits)
		if fits && (first || score > best) {
			winner = n.Name
			best = score
			first = false
		}
	}
	fmt.Printf("winner=%s\\n", winner)
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the non-fitting node",
        type: "stdout_contains",
        expected: "node-c free=200m score=-300 fits=false",
      },
      {
        id: "t2",
        description: "Prints the winning node",
        type: "stdout_contains",
        expected: "winner=node-b",
      },
    ],
  },
  {
    id: "41-14",
    moduleId: "41-kubernetes-for-go-developers",
    title: "Taints and Tolerations",
    slug: "taints-and-tolerations",
    explanationMarkdown: `# Taints and Tolerations

Your GPU node sits empty. Ordinary pods never land there. That is on purpose. A taint marks a node as reserved. A toleration on a pod says: this pod may ignore that mark. Taints and tolerations are the scheduler filter for special hardware and protected nodes.

A taint has a key, a value, and an effect. This lesson uses effect \`NoSchedule\`. NoSchedule means: do not place new pods here unless the pod tolerates this taint. Existing pods are not evicted by a NoSchedule taint. Other effects exist. PreferNoSchedule is a soft hint. NoExecute evicts pods that do not tolerate it.

| Node | Taint | Pod toleration | Placed? |
| :--- | :--- | :--- | :--- |
| node-a | dedicated=gpu NoSchedule | tolerates gpu | yes |
| node-b | dedicated=storage NoSchedule | none | no |
| node-c | none | none needed | yes |

## The match rule

\`\`\`go
func Tolerates(t Taint, tols []Toleration) bool {
	for _, tol := range tols {
		if tol.Key == t.Key && tol.Value == t.Value {
			return true
		}
	}
	return false
}
\`\`\`

A pod tolerates a taint when some toleration has the same key and value. Effect must also match in real clusters when the toleration names one. Our model matches key and value, and treats a node with no blocking taint as open. One untolerated NoSchedule taint blocks the node. Every taint must be tolerated.

This is a filter, not a score. A tolerated taint does not pull pods toward the node. It only stops the taint from pushing them away. Scoring still decides among open nodes.

> **Gotcha:** tolerating a taint is not the same as requesting the hardware. A pod with the gpu toleration can still land on a plain node if one scores higher. Tolerations open doors. They do not aim traffic.

## Common uses

Reserve GPU nodes for GPU work. Keep cluster critical pods off general nodes. Drain a node for maintenance by tainting it, then wait for pods to finish. In each case the taint is the fence and the toleration is the key held by the right pods.

The failure mode is a missing key. A pod that needs the GPU node gets no toleration, stays pending, and no error names the taint at first glance. The pending reason in a real cluster lists the taint. In this model, the schedulable flag is that reason.

## The practical rule

Taint the node for the work it must refuse. Tolerate only on pods that truly need that node. When a pod is pending, list node taints and pod tolerations side by side and check key, value, and effect one by one.`,
    exercise: `Node-a holds GPU work and carries a \`dedicated=gpu\` taint. Node-b carries \`dedicated=storage\`. Node-c is plain. The billing pod tolerates only the gpu taint.

1. Define \`Taint\` with \`Key\`, \`Value\`, and \`Effect\`. Define \`Toleration\` with \`Key\` and \`Value\`.
2. Write \`Tolerates(t Taint, tols []Toleration) bool\`.
3. For each node, print its taint text (or \`none\`), whether the pod tolerates it, and the schedulable verdict.

\`\`\`
Expected output:
node-a taint=dedicated=gpu:NoSchedule toleration=yes schedulable=true
node-b taint=dedicated=storage:NoSchedule toleration=no schedulable=false
node-c taint=none toleration=yes schedulable=true
\`\`\``,
    hints: [
      "A node with no taints is schedulable. Model that case with a nil taint pointer or an empty key check.",
      "Tolerates loops tolerations and compares key and value on each one.",
      "Print toleration as yes when the node has no taint. The placeholder word is `none` for the taint text.",
    ],
    keyTakeaway:
      "A NoSchedule taint refuses new pods unless a toleration matches its key and value, and one untolerated taint blocks the whole node.",
    starterCode: `package main

import "fmt"

type Taint struct {
	Key    string
	Value  string
	Effect string
}

type Toleration struct {
	Key   string
	Value string
}

func Tolerates(t Taint, tols []Toleration) bool {
	// TODO: return true when any toleration matches key and value.
	return false
}

func main() {
	tols := []Toleration{{Key: "dedicated", Value: "gpu"}}
	taint := Taint{Key: "dedicated", Value: "gpu", Effect: "NoSchedule"}

	// TODO: print one verdict line per node.
	fmt.Println(Tolerates(taint, tols))
}
`,
    solutionCode: `package main

import "fmt"

type Taint struct {
	Key    string
	Value  string
	Effect string
}

type Toleration struct {
	Key   string
	Value string
}

type Node struct {
	Name  string
	Taint *Taint
}

func Tolerates(t Taint, tols []Toleration) bool {
	for _, tol := range tols {
		if tol.Key == t.Key && tol.Value == t.Value {
			return true
		}
	}
	return false
}

func main() {
	tols := []Toleration{{Key: "dedicated", Value: "gpu"}}
	nodes := []Node{
		{Name: "node-a", Taint: &Taint{Key: "dedicated", Value: "gpu", Effect: "NoSchedule"}},
		{Name: "node-b", Taint: &Taint{Key: "dedicated", Value: "storage", Effect: "NoSchedule"}},
		{Name: "node-c", Taint: nil},
	}

	for _, n := range nodes {
		if n.Taint == nil {
			fmt.Printf("%s taint=none toleration=yes schedulable=true\\n", n.Name)
			continue
		}
		ok := Tolerates(*n.Taint, tols)
		fmt.Printf("%s taint=%s=%s:%s toleration=%s schedulable=%t\\n", n.Name, n.Taint.Key, n.Taint.Value, n.Taint.Effect, yesNo(ok), ok)
	}
}

func yesNo(b bool) string {
	if b {
		return "yes"
	}
	return "no"
}
`,
    tests: [
      {
        id: "t1",
        description: "Allows the tolerated node",
        type: "stdout_contains",
        expected: "node-a taint=dedicated=gpu:NoSchedule toleration=yes schedulable=true",
      },
      {
        id: "t2",
        description: "Blocks the untolerated node",
        type: "stdout_contains",
        expected: "node-b taint=dedicated=storage:NoSchedule toleration=no schedulable=false",
      },
    ],
  },
  {
    id: "41-15",
    moduleId: "41-kubernetes-for-go-developers",
    title: "Affinity and Anti-Affinity Basics",
    slug: "affinity-and-anti-affinity-basics",
    explanationMarkdown: `# Affinity and Anti-Affinity Basics

One node fails. Both billing pods were on it. The service is down. Affinity rules exist to prevent that shape of failure. Affinity says: prefer or require nodes with certain labels. Anti-affinity says the reverse: keep pods apart, or pull pods together. This lesson covers the one rule you will use most, required anti-affinity between copies of the same app.

Required means hard. The scheduler must obey it or leave the pod pending. Preferred means soft. The scheduler treats it as a score bonus and may ignore it under pressure. Start with hard rules. Add soft rules only when hard ones start rejecting good placements.

| Rule | Meaning | If violated |
| :--- | :--- | :--- |
| required anti-affinity | copies must not share a node | pod stays pending |
| preferred anti-affinity | try to spread copies | lower score only |

## The placement check

\`\`\`go
func canPlace(node string, placed map[string]string) bool {
	return placed[node] == ""
}
\`\`\`

For required pod anti-affinity, a node is open when no placed pod with the same selector labels sits there. In this model, placed records which app each node already holds. A billing pod can go to a node only when the node holds no billing pod yet. The first fitting node in list order wins. That keeps output deterministic.

Three billing pods and two nodes cannot satisfy the rule. The third pod stays pending. That is correct behavior. The rule chose safety over placement. The fix is a third node, or a soft rule if you accept the risk.

> **Why it matters:** hard anti-affinity turns a node failure into a partial outage instead of a full one. It also turns a small cluster into a pending pod. Both outcomes are the rule working. Know which one you are looking at before you call it a bug.

## Affinity is the mirror image

Required pod affinity says a pod must land where a matching pod already runs. That suits a sidecar helper or a cache next to its app. The math mirrors: check for a matching pod on the node, instead of checking for its absence. Node affinity does the same dance with node labels, such as \`zone=us-east-1a\`.

Keep rules few. Every hard rule shrinks the set of legal nodes. Stack three hard rules and a healthy cluster can still reject your pod. Prefer one clear rule per pod, then measure pending reasons before adding more.

## The practical rule

Spread copies of one app with required anti-affinity by default. Count your nodes before you promise the spread. If copies exceed nodes, the extra pods pend on purpose, and the cure is capacity or a softer rule, chosen with eyes open.`,
    exercise: `Three billing pods must not share a node. The cluster has two nodes. Place what you can and report the rest.

1. Define \`Node\` with \`Name\`. Track placement in a map from node name to app name.
2. For each pod \`billing-1\` to \`billing-3\`, scan nodes in order. Place the pod on the first node with no billing pod.
3. Print one placement line per pod. Print a pending line when no node qualifies. Print placed and pending counts last.

\`\`\`
Expected output:
billing-1 -> node-a
billing-2 -> node-b
billing-3 -> pending (no node without a billing pod)
placed=2 pending=1
\`\`\``,
    hints: [
      "Keep a `map[string]string` from node name to the app already placed there.",
      "For each pod, loop nodes in order and take the first node whose map entry is empty.",
      "Set the map entry when you place, and count pending when the loop finds nothing.",
    ],
    keyTakeaway:
      "Required anti-affinity forbids copies of one app from sharing a node, so extra copies stay pending until capacity or a softer rule allows placement.",
    starterCode: `package main

import "fmt"

type Node struct {
	Name string
}

func main() {
	nodes := []Node{{Name: "node-a"}, {Name: "node-b"}}
	pods := []string{"billing-1", "billing-2", "billing-3"}

	// TODO: place each pod on the first node without a billing pod.
	placed := map[string]string{}
	fmt.Println(len(nodes), len(pods))
	_ = placed
}
`,
    solutionCode: `package main

import "fmt"

type Node struct {
	Name string
}

func main() {
	nodes := []Node{{Name: "node-a"}, {Name: "node-b"}}
	pods := []string{"billing-1", "billing-2", "billing-3"}

	held := map[string]string{}
	placedCount, pendingCount := 0, 0
	for _, pod := range pods {
		done := false
		for _, n := range nodes {
			if held[n.Name] == "" {
				held[n.Name] = "billing"
				fmt.Printf("%s -> %s\\n", pod, n.Name)
				placedCount++
				done = true
				break
			}
		}
		if !done {
			fmt.Printf("%s -> pending (no node without a billing pod)\\n", pod)
			pendingCount++
		}
	}
	fmt.Printf("placed=%d pending=%d\\n", placedCount, pendingCount)
}
`,
    tests: [
      {
        id: "t1",
        description: "Places the second pod on the other node",
        type: "stdout_contains",
        expected: "billing-2 -> node-b",
      },
      {
        id: "t2",
        description: "Reports placed and pending counts",
        type: "stdout_contains",
        expected: "placed=2 pending=1",
      },
    ],
  },
  {
    id: "41-16",
    moduleId: "41-kubernetes-for-go-developers",
    title: "Autoscaling: Horizontal Pod Autoscaler Math",
    slug: "autoscaling-horizontal-pod-autoscaler-math",
    explanationMarkdown: `# Autoscaling: Horizontal Pod Autoscaler Math

Traffic doubles at lunch. Three billing pods melt. You scale by hand at midnight and forget at noon. A Horizontal Pod Autoscaler, called an HPA, scales replica counts from a metric. A metric is a measured number, such as CPU use as a percent. The HPA reads the metric, computes a new count, and hands it to the Deployment.

The whole decision is one ratio. Current replicas times current metric, divided by desired metric. Round up. Clamp between min and max. That is the complete basic formula.

| Input | Meaning |
| :--- | :--- |
| current replicas | pods running now |
| current metric | measured use, such as 72 percent |
| desired metric | target use, such as 60 percent |

## The formula, step by step

\`\`\`go
raw := current * currentMetric
next := (raw + desiredMetric - 1) / desiredMetric
\`\`\`

Multiply first. 3 replicas at 72 percent against a target of 60 gives 216, divided by 60 is 3.6. Round up to 4. Rounding up matters. 3.1 replicas cannot exist, and 3 would leave pods hotter than target. Integer ceiling division uses the add-minus-one trick shown above. No floats needed.

Clamping comes last. raw results below min rise to min. Results above max fall to max. With min 1 and max 10, a raw result of 16 becomes 10. The HPA protects the cluster from its own enthusiasm during a traffic storm.

> **Why it matters:** memory metrics break this math in a specific way. Memory use per pod does not drop when you add pods, the way CPU share does. An HPA on raw memory percent can scale forever and fix nothing. CPU and requests per second scale cleanly. Memory needs care.

## Scale down needs a hold

Real HPAs delay scale down. A tolerance band around the target also stops flapping. Flapping is rapid up-down scaling from noisy metrics. A ten percent band means 54 to 66 percent against a 60 target counts as no change. This model prints the raw comparison, so a near target shows its exact action. The band is a product choice, not a math requirement.

Scale up and scale down share the same formula. The action word comes from comparing the clamped result with the current count. Higher is scale up. Lower is scale down. Equal is no change, even when clamping caused the equality.

## The practical rule

Compute replicas as ceil of current times current metric over desired metric, then clamp to min and max. Base the metric on something that truly divides across pods, and expect the clamp to do real work on your worst day.`,
    exercise: `Your billing HPA targets 60 percent CPU, with min 1 and max 10 replicas. Four cases arrive. Compute each one and print the action.

1. Write \`ceilDiv(a, b int) int\` using the add-minus-one trick.
2. Write \`replicas(current, metric, desired int) int\` that applies the formula and clamps to min 1 and max 10.
3. Print one line per case with current, metric, desired, raw result, clamped replicas, the clamped flag, and the action.

\`\`\`
Expected output:
case1 current=3 metric=72 desired=60 raw=4 replicas=4 clamped=false action=scale-up
case2 current=4 metric=30 desired=60 raw=2 replicas=2 clamped=false action=scale-down
case3 current=2 metric=58 desired=60 raw=2 replicas=2 clamped=false action=no-change
case4 current=10 metric=95 desired=60 raw=16 replicas=10 clamped=true action=no-change
\`\`\``,
    hints: [
      "Ceiling division for positive ints is `(a + b - 1) / b`.",
      "Raw is current times metric over desired, rounded up. Clamp after computing raw.",
      "The action compares clamped replicas with current. Greater is scale-up, smaller is scale-down.",
    ],
    keyTakeaway:
      "Desired replicas equal the ceiling of current replicas times current metric over desired metric, clamped between min and max.",
    starterCode: `package main

import "fmt"

func ceilDiv(a, b int) int {
	// TODO: return a over b rounded up, using (a + b - 1) / b.
	return a / b
}

func replicas(current, metric, desired int) (int, int, bool) {
	raw := ceilDiv(current*metric, desired)
	// TODO: clamp raw to min 1 and max 10. Return result, raw, clamped flag.
	return raw, raw, false
}

func main() {
	r, raw, clamped := replicas(3, 72, 60)
	fmt.Printf("case1 current=3 metric=72 desired=60 raw=%d replicas=%d clamped=%t action=scale-up\\n", raw, r, clamped)
}
`,
    solutionCode: `package main

import "fmt"

func ceilDiv(a, b int) int {
	return (a + b - 1) / b
}

func replicas(current, metric, desired int) (int, int, bool) {
	raw := ceilDiv(current*metric, desired)
	result := raw
	if result < 1 {
		result = 1
	}
	if result > 10 {
		result = 10
	}
	return result, raw, result != raw
}

func action(current, next int) string {
	if next > current {
		return "scale-up"
	}
	if next < current {
		return "scale-down"
	}
	return "no-change"
}

func main() {
	cases := []struct{ Current, Metric, Desired int }{
		{3, 72, 60},
		{4, 30, 60},
		{2, 58, 60},
		{10, 95, 60},
	}
	for i, c := range cases {
		next, raw, clamped := replicas(c.Current, c.Metric, c.Desired)
		fmt.Printf("case%d current=%d metric=%d desired=%d raw=%d replicas=%d clamped=%t action=%s\\n", i+1, c.Current, c.Metric, c.Desired, raw, next, clamped, action(c.Current, next))
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Scales up for hot pods",
        type: "stdout_contains",
        expected: "case1 current=3 metric=72 desired=60 raw=4 replicas=4 clamped=false action=scale-up",
      },
      {
        id: "t2",
        description: "Clamps the storm case to max",
        type: "stdout_contains",
        expected: "case4 current=10 metric=95 desired=60 raw=16 replicas=10 clamped=true action=no-change",
      },
    ],
  },
  {
    id: "41-17",
    moduleId: "41-kubernetes-for-go-developers",
    title: "Jobs and CronJobs",
    slug: "jobs-and-cronjobs",
    explanationMarkdown: `# Jobs and CronJobs

A billing report must run once, tonight, to completion. A long running server is the wrong shape. A Job runs a task until it finishes. A CronJob starts Jobs on a schedule. Think of a Job as a to-do item with a count, and a CronJob as a clock that creates to-do items.

A Job has completions, the total number of successful runs needed. Parallelism is how many may run at once. Five completions with parallelism two finishes in three batches. Each batch runs pod indexes 0 and 1, then 2 and 3, then 4 alone.

| Field | Meaning |
| :--- | :--- |
| completions | total successful runs needed |
| parallelism | max runs at the same time |
| schedule | when a CronJob starts a Job |

## Batch math for a Job

\`\`\`go
for index := 0; index < done+parallelism && index < completions; index++ {
	// run pod index
}
\`\`\`

Count done after each batch, not after each pod. The controller starts up to parallelism pods, waits for successes, and starts the next batch. If a pod fails, the controller retries until completions succeed or a backoff limit hits. Backoff is the retry limit. This model assumes every run succeeds, so the plan is pure batch counting.

Pod indexes make retries visible. Index 4 is the fifth and last run. With completions 5, indexes run 0 through 4 exactly once each in the success path. Print batches, not individual pods, and the plan stays readable.

## Cron schedules in one line

\`\`\`text
*/15 * * * *
minute hour day month weekday
\`\`\`

A cron string has five fields. The first is minute. \`*/15\` means every fifteen minutes. The next run after 10:07 is 10:15, then 10:30, then 10:45. Compute the next hit by stepping forward one minute until the minute field matches. Fixed start times keep the exercise deterministic. Always anchor tests to a fixed \`time.Date\` value, never to the wall clock.

> **Gotcha:** a CronJob that starts a slow Job every minute stacks overlapping Jobs. Each run is independent. The report that should run once starts five times. Set the schedule wider than the runtime, or use a concurrency policy that forbids overlap.

## The practical rule

Use a Job for run-to-completion work with a counted number of tries. Use a CronJob when work repeats on a clock. Plan batches from completions and parallelism, and compute schedule hits from a fixed start time when you test.`,
    exercise: `The nightly billing backfill needs 5 completions, 2 at a time. The CronJob runs every 15 minutes. Starting from a fixed time of 2026-01-05 10:07 UTC, compute the plan and the next three runs.

1. Print the job line with name \`billing-backfill\`, completions 5, and parallelism 2.
2. Loop batches. Print batch number, the pod indexes in that batch, and the done count after the batch.
3. Build the start time with \`time.Date\`. Step minute by minute until the minute is divisible by 15. Print the next three run times in \`2006-01-02 15:04\` format with a UTC suffix. Print the job status lines last.

\`\`\`
Expected output:
job billing-backfill completions=5 parallelism=2
batch1 pods=0,1 done=2
batch2 pods=2,3 done=4
batch3 pods=4 done=5
status: complete
cron schedule=*/15 * * * * next runs:
  2026-01-05 10:15 UTC
  2026-01-05 10:30 UTC
  2026-01-05 10:45 UTC
\`\`\``,
    hints: [
      "Batches start at done and step by parallelism while the index stays below completions.",
      "Join the indexes in a batch with commas. A small helper or loop flag avoids a trailing comma.",
      "Find the next run by adding one minute at a time until `t.Minute()%15 == 0`, then add 15 minutes per step.",
    ],
    keyTakeaway:
      "A Job finishes completions successes in batches of parallelism, and a CronJob creates those Jobs on a cron schedule you can compute from any fixed start time.",
    starterCode: `package main

import (
	"fmt"
	"time"
)

func main() {
	completions := 5
	parallelism := 2
	start := time.Date(2026, 1, 5, 10, 7, 0, 0, time.UTC)

	// TODO: print job and batch lines, then the next three cron runs.
	fmt.Println(completions, parallelism)
	fmt.Println(start.Format("2006-01-02 15:04"))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"strings"
	"time"
)

func main() {
	completions := 5
	parallelism := 2
	start := time.Date(2026, 1, 5, 10, 7, 0, 0, time.UTC)

	fmt.Printf("job billing-backfill completions=%d parallelism=%d\\n", completions, parallelism)
	done := 0
	batch := 0
	for done < completions {
		batch++
		var idx []string
		for i := done; i < done+parallelism && i < completions; i++ {
			idx = append(idx, fmt.Sprintf("%d", i))
		}
		done += len(idx)
		fmt.Printf("batch%d pods=%s done=%d\\n", batch, strings.Join(idx, ","), done)
	}
	fmt.Println("status: complete")
	fmt.Println("cron schedule=*/15 * * * * next runs:")
	t := start
	for n := 0; n < 3; n++ {
		t = t.Add(time.Minute)
		for t.Minute()%15 != 0 {
			t = t.Add(time.Minute)
		}
		fmt.Printf("  %s UTC\\n", t.Format("2006-01-02 15:04"))
		if n < 2 {
			t = t.Add(14 * time.Minute)
		}
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the batch plan",
        type: "stdout_contains",
        expected: "batch2 pods=2,3 done=4",
      },
      {
        id: "t2",
        description: "Prints the first cron run",
        type: "stdout_contains",
        expected: "2026-01-05 10:15 UTC",
      },
    ],
  },
  {
    id: "41-18",
    moduleId: "41-kubernetes-for-go-developers",
    title: "Persistent Volumes in Plain Terms",
    slug: "persistent-volumes-in-plain-terms",
    explanationMarkdown: `# Persistent Volumes in Plain Terms

Your billing pod writes an invoice file. The pod restarts. The file is gone. Pod storage is ephemeral. Ephemeral means it lives and dies with the pod. Data that must survive needs a PersistentVolume. A PersistentVolume, called a PV, is storage carved out outside any pod. A pod claims it through a PersistentVolumeClaim, called a PVC.

The claim states needs: capacity, access modes, and usually a storage class. Access modes say who may mount it. ReadWriteOnce means one node mounts it read-write. ReadOnlyMany means many nodes mount it read only. The binder matches claims to volumes. Binding means pairing one claim with one volume.

| Need | Example | PV must satisfy |
| :--- | :--- | :--- |
| capacity | 8Gi | at least 8Gi |
| access mode | ReadWriteOnce | includes the mode |
| storage class | fast | same class |

## How the matcher decides

\`\`\`go
if pv.CapacityGi < claim.RequestGi {
	continue
}
\`\`\`

Check class first. A fast claim never binds a slow volume. Check capacity next. The volume must be at least as large as the request. Bigger is fine. Waste is allowed, shortage is not. Check access modes last. Every mode the claim needs must be present on the volume.

A claim with no match stays Pending. Pending here means waiting for storage, not waiting for a node. The pod that needs the claim does not start. That stall protects your data. A pod running without its volume would write into empty space and lose the work.

> **Why it matters:** size mistakes fail silently at bind time and loudly at runtime. A claim that binds a volume that is too small works until the disk fills. Read the bound volume capacity when you review a claim, not just the request.

## The one-to-one rule

A bound PV serves one claim. A bound claim serves one PV. Unbinding happens when the claim is deleted, and the volume policy decides whether data survives. That is why deletion of a claim is a data decision, not housekeeping. Check the reclaim policy before you delete anything with a volume attached.

## The practical rule

State capacity, access modes, and class on the claim. Match volumes that meet or beat every need. Treat Pending as "no storage matched", and never delete a claim to fix a pending pod without checking what happens to the data.`,
    exercise: `Two volumes exist. \`pv-fast\` is 10Gi, \`ReadWriteOnce\`, class \`fast\`. \`pv-slow\` is 5Gi, \`ReadWriteOnce\`, class \`slow\`. Three claims ask for storage. Bind what you can.

1. Define \`PV\` with \`Name\`, \`CapacityGi\`, \`Modes\`, and \`Class\`. Define \`PVC\` with \`Name\`, \`RequestGi\`, \`Modes\`, and \`Class\`.
2. Write \`bind(pvc PVC, pvs []PV) string\` returning the volume name or an empty string. Check class, capacity, and modes.
3. Print one verdict line per claim, then the ephemeral note line.

\`\`\`
Expected output:
pvc billing-data request=8Gi class=fast -> bound pv-fast
pvc huge-data request=20Gi class=fast -> pending (no matching PV)
pvc tiny-cache request=1Gi class=slow -> bound pv-slow
note: pod files are ephemeral, PV data survives pod deletion
\`\`\``,
    hints: [
      "Loop volumes in order. Skip any volume whose class differs from the claim class.",
      "Skip volumes smaller than the request. Then confirm every claim mode exists on the volume.",
      "Return the first volume that passes all three checks. An empty string means pending.",
    ],
    keyTakeaway:
      "A PVC binds the first PV that matches its class, meets its capacity, and offers its access modes; pod files die with the pod, PV data does not.",
    starterCode: `package main

import "fmt"

type PV struct {
	Name       string
	CapacityGi int
	Modes      []string
	Class      string
}

type PVC struct {
	Name      string
	RequestGi int
	Modes     []string
	Class     string
}

func bind(pvc PVC, pvs []PV) string {
	// TODO: return the first matching PV name, or empty string.
	return ""
}

func main() {
	pvs := []PV{
		{Name: "pv-fast", CapacityGi: 10, Modes: []string{"ReadWriteOnce"}, Class: "fast"},
	}
	claim := PVC{Name: "billing-data", RequestGi: 8, Modes: []string{"ReadWriteOnce"}, Class: "fast"}

	// TODO: print one verdict line per claim, then the note line.
	fmt.Println(bind(claim, pvs))
}
`,
    solutionCode: `package main

import "fmt"

type PV struct {
	Name       string
	CapacityGi int
	Modes      []string
	Class      string
}

type PVC struct {
	Name      string
	RequestGi int
	Modes     []string
	Class     string
}

func hasMode(modes []string, want string) bool {
	for _, m := range modes {
		if m == want {
			return true
		}
	}
	return false
}

func bind(pvc PVC, pvs []PV) string {
	for _, pv := range pvs {
		if pv.Class != pvc.Class {
			continue
		}
		if pv.CapacityGi < pvc.RequestGi {
			continue
		}
		ok := true
		for _, m := range pvc.Modes {
			if !hasMode(pv.Modes, m) {
				ok = false
			}
		}
		if ok {
			return pv.Name
		}
	}
	return ""
}

func main() {
	pvs := []PV{
		{Name: "pv-fast", CapacityGi: 10, Modes: []string{"ReadWriteOnce"}, Class: "fast"},
		{Name: "pv-slow", CapacityGi: 5, Modes: []string{"ReadWriteOnce"}, Class: "slow"},
	}
	claims := []PVC{
		{Name: "billing-data", RequestGi: 8, Modes: []string{"ReadWriteOnce"}, Class: "fast"},
		{Name: "huge-data", RequestGi: 20, Modes: []string{"ReadWriteOnce"}, Class: "fast"},
		{Name: "tiny-cache", RequestGi: 1, Modes: []string{"ReadWriteOnce"}, Class: "slow"},
	}

	for _, c := range claims {
		if name := bind(c, pvs); name != "" {
			fmt.Printf("pvc %s request=%dGi class=%s -> bound %s\\n", c.Name, c.RequestGi, c.Class, name)
		} else {
			fmt.Printf("pvc %s request=%dGi class=%s -> pending (no matching PV)\\n", c.Name, c.RequestGi, c.Class)
		}
	}
	fmt.Println("note: pod files are ephemeral, PV data survives pod deletion")
}
`,
    tests: [
      {
        id: "t1",
        description: "Binds the fast claim",
        type: "stdout_contains",
        expected: "pvc billing-data request=8Gi class=fast -> bound pv-fast",
      },
      {
        id: "t2",
        description: "Leaves the huge claim pending",
        type: "stdout_contains",
        expected: "pvc huge-data request=20Gi class=fast -> pending (no matching PV)",
      },
    ],
  },
  {
    id: "41-19",
    moduleId: "41-kubernetes-for-go-developers",
    title: "Ingress: HTTP Routing into the Cluster",
    slug: "ingress-http-routing-into-the-cluster",
    explanationMarkdown: `# Ingress: HTTP Routing into the Cluster

External users type \`billing.example.com\`. Traffic arrives at the cluster edge. Something must read the host and path and pick the right internal Service. That something is an Ingress. An Ingress is an HTTP router at the cluster door. It matches rules and forwards to Services. Services then forward to pods, as in lesson 7.

An Ingress does not run your app. It is a rule table plus a data path that honors the table. TLS, certificates, and load balancing sit beside it in real clusters. This lesson covers the decision you control: which Service gets which request.

| Host | Path prefix | Service |
| :--- | :--- | :--- |
| billing.example.com | /api | billing |
| billing.example.com | / | web-frontend |
| api.example.com | / | billing |

## Longest prefix wins

\`\`\`go
if strings.HasPrefix(reqPath, rule.Path) {
	// candidate match
}
\`\`\`

Match the host first. Then collect every path that is a prefix of the request path. The longest matching prefix wins. \`/api/invoices\` matches both \`/\` and \`/api\` on \`billing.example.com\`. The longer prefix, \`/api\`, wins, so billing gets the call. A tie or a missing host means no match. No match means the request gets no Service.

Prefix matching has a sharp edge. \`/apiary\` also starts with \`/api\`. It routes to billing unless a longer rule covers it. Path boundaries are your problem to design. Segment aware rules cost more to write and save debugging time later.

> **Gotcha:** an Ingress with no matching rule does not error the way an app does. The request simply has nowhere to go. A 404 from the edge with healthy pods usually means host spelling, a missing path rule, or a prefix that lost to a shorter one.

## Ingress, Service, pod

Requests flow inwards in layers. Ingress picks a Service by host and path. The Service picks ready pods by selector. The pod serves the request on targetPort. Debug from the outside in. First the host and path. Then the endpoint list. Then the pod itself. Each layer either delivers or explains the failure.

## The practical rule

Write rules as longest prefix wins, check host spelling character by character, and remember that \`/api\` also catches \`/apiary\`. When a request lands in the wrong Service, print the matched rule before you change any app code.`,
    exercise: `Three requests arrive. Two must route, one must not. Print the Service chosen for each request.

1. Define \`Rule\` with \`Host\`, \`Path\`, \`Service\`, and \`Port\`. Define \`Request\` with \`Method\`, \`Host\`, and \`Path\`.
2. Write \`route(req Request, rules []Rule) (Rule, bool)\`. Match the host, then take the longest path prefix that matches.
3. Print one line per request: method, host, path, arrow, then the Service and port, or \`no match\`.

\`\`\`
Expected output:
GET billing.example.com/api/invoices -> service billing port=80
GET billing.example.com/ -> service web-frontend port=80
GET unknown.example.com/ -> no match
\`\`\``,
    hints: [
      "Filter rules by host first. Then among prefix matches keep the rule with the longest Path.",
      "`strings.HasPrefix(reqPath, rule.Path)` is the prefix test. Track the best length found so far.",
      "Print with the request fields and the winning Service name and port, or the words no match.",
    ],
    keyTakeaway:
      "An Ingress routes by host plus path with longest-prefix wins to a Service, and the Service then forwards to ready pods.",
    starterCode: `package main

import (
	"fmt"
	"strings"
)

type Rule struct {
	Host    string
	Path    string
	Service string
	Port    int
}

type Request struct {
	Method string
	Host   string
	Path   string
}

func route(req Request, rules []Rule) (Rule, bool) {
	// TODO: match host, then longest prefix. Return the rule and true, or zero and false.
	_ = strings.HasPrefix
	return Rule{}, false
}

func main() {
	rules := []Rule{
		{Host: "billing.example.com", Path: "/api", Service: "billing", Port: 80},
	}
	req := Request{Method: "GET", Host: "billing.example.com", Path: "/api/invoices"}

	// TODO: print one routed line per request.
	fmt.Println(route(req, rules))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"strings"
)

type Rule struct {
	Host    string
	Path    string
	Service string
	Port    int
}

type Request struct {
	Method string
	Host   string
	Path   string
}

func route(req Request, rules []Rule) (Rule, bool) {
	var best Rule
	found := false
	for _, r := range rules {
		if r.Host != req.Host {
			continue
		}
		if !strings.HasPrefix(req.Path, r.Path) {
			continue
		}
		if !found || len(r.Path) > len(best.Path) {
			best = r
			found = true
		}
	}
	return best, found
}

func main() {
	rules := []Rule{
		{Host: "billing.example.com", Path: "/api", Service: "billing", Port: 80},
		{Host: "billing.example.com", Path: "/", Service: "web-frontend", Port: 80},
		{Host: "api.example.com", Path: "/", Service: "billing", Port: 80},
	}
	requests := []Request{
		{Method: "GET", Host: "billing.example.com", Path: "/api/invoices"},
		{Method: "GET", Host: "billing.example.com", Path: "/"},
		{Method: "GET", Host: "unknown.example.com", Path: "/"},
	}

	for _, req := range requests {
		if r, ok := route(req, rules); ok {
			fmt.Printf("%s %s%s -> service %s port=%d\\n", req.Method, req.Host, req.Path, r.Service, r.Port)
		} else {
			fmt.Printf("%s %s%s -> no match\\n", req.Method, req.Host, req.Path)
		}
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Routes the api path to billing",
        type: "stdout_contains",
        expected: "GET billing.example.com/api/invoices -> service billing port=80",
      },
      {
        id: "t2",
        description: "Reports no match for the unknown host",
        type: "stdout_contains",
        expected: "GET unknown.example.com/ -> no match",
      },
    ],
  },
  {
    id: "41-20",
    moduleId: "41-kubernetes-for-go-developers",
    title: "Admission Validators: Reject Bad Specs Early",
    slug: "admission-validators-reject-bad-specs-early",
    explanationMarkdown: `# Admission Validators: Reject Bad Specs Early

A pod spec reaches the cluster with no image. The scheduler assigns a node. The kubelet tries to start nothing. The pod fails in a loop, and the error points at the node, not at the spec. Admission stops this class of failure at the door. Admission is the step where the api-server checks a new or changed object before it stores it.

A validator is a function that returns errors for bad input. An admission validator runs on the server side, for every writer. Your own client check helps you locally. The server check protects everyone else, including the tired person at 3 a.m. with the wrong YAML file.

| Check | Error when broken |
| :--- | :--- |
| image present | image is required |
| cpu limit set | cpu limit is required |
| memory limit set | memory limit is required |
| hostNetwork false | hostNetwork must be false |
| ports unique | duplicate port N |

## Validate before anything runs

\`\`\`go
func ValidatePod(p PodSpec) []string {
	var errs []string
	if p.Image == "" {
		errs = append(errs, "image is required")
	}
	return errs
}
\`\`\`

Return a slice of errors, not one error. A spec can be wrong in three ways at once. One error per pass forces the author to fix, resubmit, and rediscover the next problem. A full list fixes the spec in one round trip. Empty slice means valid. That convention keeps callers simple.

Checks run in a fixed order: identity fields first, resources next, dangerous settings after. Order decides the message order, so tests can match exact lines. Keep the order stable and document it in the rule table above.

## Why these five checks

A missing image can never run. Missing limits break placement math, because zero always fits and never yields. CPU and memory are separate checks because apps often set one and forget the other. \`hostNetwork: true\` gives the pod the node network namespace. The pod shares the node IP and ports. That is a rare, deliberate need, and most specs should never ask for it. Duplicate ports mean two containers claim one door. Traffic lands on luck.

> **Gotcha:** a validator that only checks presence passes \`image: "billing"\` with no tag. The cluster reads that as \`latest\`. Latest changes between pulls, so two nodes can run different builds under one name. Presence checks catch empty values. Tag checks catch moving ones. Rule out both if your team pins versions.

## Where validation belongs

Client libraries validate for fast feedback. Admission validates for safety. Both run the same rules from the same function in this model. Put the rule list in one place, test it with bad specs built in Go, and reject loudly at submit time. A loud rejection at the door beats a quiet failure on a node.

## The practical rule

Validate every field the scheduler and kubelet trust: image, limits, network mode, and ports. Collect all errors, print them in a stable order, and treat an empty error list as the only pass. Reject bad specs before storage, never after startup.`,
    exercise: `Your team keeps accepting pod specs that fail on nodes. You write the admission validator first, in Go, and test it against five specs.

1. Define \`PodSpec\` with \`Name\`, \`Image\`, \`CPULimitM\`, \`MemLimitMi\`, \`HostNetwork\`, and \`Ports\`.
2. Write \`ValidatePod(p PodSpec) []string\`. Collect errors in this order: missing image, missing cpu limit, missing memory limit, hostNetwork true, duplicate ports.
3. Print one verdict line per pod. A valid pod prints \`valid\`. An invalid pod prints \`invalid:\` plus its errors joined with semicolons.

\`\`\`
Expected output:
pod good-pod: valid
pod no-image: invalid: image is required
pod no-limits: invalid: cpu limit is required; memory limit is required
pod host-network: invalid: hostNetwork must be false
pod dup-ports: invalid: duplicate port 8080
\`\`\``,
    hints: [
      "Append one error string per failed check. Return the slice. Empty means valid.",
      "Track seen ports in a map. When a port repeats, append a duplicate port error for it.",
      "Join errors with `strings.Join(errs, \"; \")` and print `pod %s: invalid: %s` with name and joined text.",
    ],
    keyTakeaway:
      "Admission validation rejects bad specs before they are stored: require an image and limits, forbid hostNetwork, require unique ports, and report every error at once.",
    starterCode: `package main

import (
	"fmt"
	"strings"
)

type PodSpec struct {
	Name        string
	Image       string
	CPULimitM   int
	MemLimitMi  int
	HostNetwork bool
	Ports       []int
}

func ValidatePod(p PodSpec) []string {
	// TODO: check image, limits, hostNetwork, and duplicate ports in order.
	_ = strings.Join
	return nil
}

func main() {
	pods := []PodSpec{
		{Name: "good-pod", Image: "registry.example.com/billing:1.4.2", CPULimitM: 500, MemLimitMi: 512, Ports: []int{8080}},
	}

	// TODO: print one valid or invalid verdict line per pod.
	fmt.Println(pods[0].Name)
}
`,
    solutionCode: `package main

import (
	"fmt"
	"strings"
)

type PodSpec struct {
	Name        string
	Image       string
	CPULimitM   int
	MemLimitMi  int
	HostNetwork bool
	Ports       []int
}

func ValidatePod(p PodSpec) []string {
	var errs []string
	if p.Image == "" {
		errs = append(errs, "image is required")
	}
	if p.CPULimitM <= 0 {
		errs = append(errs, "cpu limit is required")
	}
	if p.MemLimitMi <= 0 {
		errs = append(errs, "memory limit is required")
	}
	if p.HostNetwork {
		errs = append(errs, "hostNetwork must be false")
	}
	seen := map[int]bool{}
	for _, port := range p.Ports {
		if seen[port] {
			errs = append(errs, fmt.Sprintf("duplicate port %d", port))
		}
		seen[port] = true
	}
	return errs
}

func main() {
	pods := []PodSpec{
		{Name: "good-pod", Image: "registry.example.com/billing:1.4.2", CPULimitM: 500, MemLimitMi: 512, Ports: []int{8080}},
		{Name: "no-image", Image: "", CPULimitM: 500, MemLimitMi: 512, Ports: []int{8080}},
		{Name: "no-limits", Image: "registry.example.com/billing:1.4.2", Ports: []int{8080}},
		{Name: "host-network", Image: "registry.example.com/billing:1.4.2", CPULimitM: 500, MemLimitMi: 512, HostNetwork: true, Ports: []int{8080}},
		{Name: "dup-ports", Image: "registry.example.com/billing:1.4.2", CPULimitM: 500, MemLimitMi: 512, Ports: []int{8080, 8080}},
	}

	for _, p := range pods {
		errs := ValidatePod(p)
		if len(errs) == 0 {
			fmt.Printf("pod %s: valid\\n", p.Name)
		} else {
			fmt.Printf("pod %s: invalid: %s\\n", p.Name, strings.Join(errs, "; "))
		}
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Accepts the good pod",
        type: "stdout_contains",
        expected: "pod good-pod: valid",
      },
      {
        id: "t2",
        description: "Reports both missing limits",
        type: "stdout_contains",
        expected: "pod no-limits: invalid: cpu limit is required; memory limit is required",
      },
    ],
  },
  {
    id: "41-21",
    moduleId: "41-kubernetes-for-go-developers",
    title: "The Reconciler Loop: Observe, Compare, Act",
    slug: "the-reconciler-loop-observe-compare-act",
    explanationMarkdown: `# The Reconciler Loop: Observe, Compare, Act

A pod dies. Nobody runs a command. A new pod appears minutes later. The system healed itself by comparing what exists with what should exist. That compare-and-fix cycle is reconciliation. A reconciler is the loop that does it. Every controller in Kubernetes is this loop with different rules.

Three words cover the whole loop. Observe reads current state. Compare checks it against desired state. Act creates, deletes, or updates to close the gap. Then the loop repeats. It never ends. It only stops mattering when the gap stays at zero.

| Step | Question | Source |
| :--- | :--- | :--- |
| observe | what exists now? | the store |
| compare | what is missing or extra? | desired minus actual |
| act | fix one gap | create or delete |

## One action per pass

\`\`\`go
for round := 1; round <= 3; round++ {
	// observe, compare, act once
}
\`\`\`

Acting once per pass keeps each step honest. The next pass re-reads the store, so it acts on fresh facts. A loop that creates three pods from one stale count can overshoot if another writer acted in between. Small steps plus fresh reads converge safely. Convergence means the gap reaches zero and stays there.

Failed pods get deleted before replacements get created here. That order frees the name and the slot first. Other controllers create first and delete later. Both converge. The invariant is counting only healthy pods as progress.

> **Why it matters:** level-based loops forgive missed events. An edge-based system that only reacts to a "pod died" signal misses the signal once and stays wrong forever. The reconciler re-reads the world every pass. Missed signals heal on the next round by construction.

## What the store is doing

The store is a slice in this model. A real store is the api-server backed by etcd. The reconciler reads through the same interface either way. That is the pattern from earlier modules: code against a small store contract, swap the backing later.

Name generation belongs to the loop too. This model counts up from the highest existing number. A real controller uses generated names. The rule is the same. New names must not collide with live ones.

## The practical rule

Write controllers as observe, compare, act, repeat. Count from a fresh read each round. Take one corrective step per pass. Stop when healthy equals desired, and let the next event or timer start the loop again.`,
    exercise: `Billing wants 3 healthy pods. \`billing-2\` failed. Run the reconciler for three rounds over a fake store and print the diff each round.

1. Model the store as a slice of \`PodState\` with \`Name\` and \`Healthy\`. Start with \`billing-1\` healthy and \`billing-2\` failed.
2. Each round, count healthy pods. If a failed pod exists, delete the first one. Else, if healthy is below 3, create the next numbered pod as healthy.
3. Print one round line per pass with desired, healthy before the action, and the action. Print the converged line after the loop.

\`\`\`
Expected output:
round1 desired=3 healthy=1 action=delete billing-2
round2 desired=3 healthy=1 action=create billing-3
round3 desired=3 healthy=2 action=create billing-4
converged: healthy=3 desired=3
\`\`\``,
    hints: [
      "Count healthy at the top of each round, before acting. That pre-action count is what the line prints.",
      "Find the first failed pod by scanning the slice. Deleting means rebuilding the slice without it.",
      "Keep a next number starting at 3. Creating appends a healthy pod and bumps the number.",
    ],
    keyTakeaway:
      "A reconciler loops observe, compare, act: read the store, measure the gap to desired state, take one corrective step, and repeat until converged.",
    starterCode: `package main

import "fmt"

type PodState struct {
	Name    string
	Healthy bool
}

func main() {
	desired := 3
	store := []PodState{
		{Name: "billing-1", Healthy: true},
		{Name: "billing-2", Healthy: false},
	}

	// TODO: run 3 rounds over the store, then print the converged line.
	fmt.Println(desired, len(store))
}
`,
    solutionCode: `package main

import "fmt"

type PodState struct {
	Name    string
	Healthy bool
}

func main() {
	desired := 3
	store := []PodState{
		{Name: "billing-1", Healthy: true},
		{Name: "billing-2", Healthy: false},
	}
	next := 3

	for round := 1; round <= 3; round++ {
		healthy := 0
		failedIdx := -1
		for i, p := range store {
			if p.Healthy {
				healthy++
			} else if failedIdx < 0 {
				failedIdx = i
			}
		}
		if failedIdx >= 0 {
			name := store[failedIdx].Name
			store = append(store[:failedIdx], store[failedIdx+1:]...)
			fmt.Printf("round%d desired=%d healthy=%d action=delete %s\\n", round, desired, healthy, name)
		} else if healthy < desired {
			name := fmt.Sprintf("billing-%d", next)
			next++
			store = append(store, PodState{Name: name, Healthy: true})
			fmt.Printf("round%d desired=%d healthy=%d action=create %s\\n", round, desired, healthy, name)
		}
	}

	healthy := 0
	for _, p := range store {
		if p.Healthy {
			healthy++
		}
	}
	fmt.Printf("converged: healthy=%d desired=%d\\n", healthy, desired)
}
`,
    tests: [
      {
        id: "t1",
        description: "Deletes the failed pod in round 1",
        type: "stdout_contains",
        expected: "round1 desired=3 healthy=1 action=delete billing-2",
      },
      {
        id: "t2",
        description: "Reports convergence after round 3",
        type: "stdout_contains",
        expected: "converged: healthy=3 desired=3",
      },
    ],
  },
  {
    id: "41-22",
    moduleId: "41-kubernetes-for-go-developers",
    title: "The API Server and etcd: Everything Is an Object",
    slug: "the-api-server-and-etcd-everything-is-an-object",
    explanationMarkdown: `# The API Server and etcd: Everything Is an Object

You run a command to create a pod. The command sends an object to the api-server. The api-server checks it, stores it in etcd, and replies. From that moment the pod exists as data, even before any container starts. Everything in Kubernetes is an object like this. Pods, Services, ConfigMaps, and roles all follow the same rule.

An object has a kind, a name, and usually a namespace. Kind says what sort of thing it is, such as \`Pod\` or \`Service\`. Etcd is the database behind the api-server. It stores key-value pairs. The key names the object. The value is the object data.

| Part | Job |
| :--- | :--- |
| api-server | accepts, checks, and serves objects |
| etcd | stores every object as key-value data |
| key | namespace plus name path |

## One store, many kinds

\`\`\`go
key := namespace + "/" + name
store[key] = Object{Kind: kind, Name: name}
\`\`\`

This lesson models the store as a Go map. The map key is \`namespace/name\`. The value holds kind and name. Create writes one entry. Get reads one key. List reads every key in sorted order. Sorting matters. Go map order is random. A list printed in map order changes between runs. Sort the keys, then print. Deterministic output is a habit, not a luxury.

Cluster scoped kinds have no namespace. The model uses the word \`cluster\` as the namespace slot so the key stays unique and printable. Real keys differ. The shape is the same: one key per object, sorted listing per prefix.

> **Why it matters:** when two tools disagree about the cluster, the store wins. \`kubectl get\` reads through the api-server from etcd. Edited files on disk mean nothing until they are written as objects. Debug the stored object, not your local copy.

## Honest limits of this model

This map is a teaching model, not etcd. Real etcd replicates across machines, watches for changes, and survives restarts. The map here does none of that. What carries over is the contract: keyed objects, create and get by key, list in sorted key order, one writer keeping keys consistent.

Admission from lesson 20 fits here too. Validation runs before the write. A rejected object never becomes a key. That ordering is the whole point of checking early.

## The practical rule

Think objects and keys. Every thing you manage has a kind, a namespace, and a name. Store it once, read it by key, list it sorted, and trust the stored object over any local file when the two disagree.`,
    exercise: `Your team loses track of which objects exist. You build a tiny store in Go, keyed by namespace and name, and print every operation.

1. Define \`Object\` with \`Kind\`, \`Name\`, and \`Namespace\`. The store is a \`map[string]Object\` keyed by namespace plus slash plus name.
2. Create five objects: the prod pod, the prod ConfigMap, the prod Service, the staging pod, and the cluster scoped ClusterRole.
3. Print one get line for an existing key and one for a missing key. Then print \`list:\` and every key sorted, with its kind.

\`\`\`
Expected output:
create prod/billing-api kind=Pod
create prod/billing-config kind=ConfigMap
create prod/billing kind=Service
create staging/billing-api kind=Pod
create cluster/cluster-admin kind=ClusterRole
get prod/billing-api -> found kind=Pod
get dev/billing-api -> not found
list:
cluster/cluster-admin kind=ClusterRole
prod/billing kind=Service
prod/billing-api kind=Pod
prod/billing-config kind=ConfigMap
staging/billing-api kind=Pod
\`\`\``,
    hints: [
      "Build the key as namespace, slash, name in one small helper so create, get, and list agree.",
      "Get checks the map with the two-value form. The ok flag tells found from not found.",
      "Collect keys, sort them with `sort.Strings`, then print each in order.",
    ],
    keyTakeaway:
      "Everything is an object with a kind and a namespace/name key: the api-server writes it to etcd, and get and sorted list are the only reads you need.",
    starterCode: `package main

import (
	"fmt"
	"sort"
)

type Object struct {
	Kind      string
	Name      string
	Namespace string
}

func key(o Object) string {
	// TODO: return namespace + "/" + name.
	return o.Name
}

func main() {
	store := map[string]Object{}
	objects := []Object{
		{Kind: "Pod", Name: "billing-api", Namespace: "prod"},
	}

	// TODO: create all objects, print gets, then print the sorted list.
	_ = sort.Strings
	fmt.Println(key(objects[0]), len(store))
}
`,
    solutionCode: `package main

import (
	"fmt"
	"sort"
)

type Object struct {
	Kind      string
	Name      string
	Namespace string
}

func key(o Object) string {
	return o.Namespace + "/" + o.Name
}

func main() {
	store := map[string]Object{}
	objects := []Object{
		{Kind: "Pod", Name: "billing-api", Namespace: "prod"},
		{Kind: "ConfigMap", Name: "billing-config", Namespace: "prod"},
		{Kind: "Service", Name: "billing", Namespace: "prod"},
		{Kind: "Pod", Name: "billing-api", Namespace: "staging"},
		{Kind: "ClusterRole", Name: "cluster-admin", Namespace: "cluster"},
	}

	for _, o := range objects {
		store[key(o)] = o
		fmt.Printf("create %s kind=%s\\n", key(o), o.Kind)
	}

	if o, ok := store["prod/billing-api"]; ok {
		fmt.Printf("get prod/billing-api -> found kind=%s\\n", o.Kind)
	}
	if _, ok := store["dev/billing-api"]; !ok {
		fmt.Println("get dev/billing-api -> not found")
	}

	fmt.Println("list:")
	keys := make([]string, 0, len(store))
	for k := range store {
		keys = append(keys, k)
	}
	sort.Strings(keys)
	for _, k := range keys {
		fmt.Printf("%s kind=%s\\n", k, store[k].Kind)
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Finds the prod pod by key",
        type: "stdout_contains",
        expected: "get prod/billing-api -> found kind=Pod",
      },
      {
        id: "t2",
        description: "Lists the cluster object first when sorted",
        type: "stdout_contains",
        expected: "cluster/cluster-admin kind=ClusterRole",
      },
    ],
  },
  {
    id: "41-23",
    moduleId: "41-kubernetes-for-go-developers",
    title: "Putting It Together: Ship the Billing API",
    slug: "putting-it-together-ship-the-billing-api",
    explanationMarkdown: `# Putting It Together: Ship the Billing API

Release day. The billing API must live in prod with config, scaling, and a public door. Each file you wrote this module becomes one manifest. Applying them in the wrong order creates confusing failures. A Deployment with no ConfigMap starts pods that crash on missing settings. A Service with no pods forwards nowhere. Order turns a pile of parts into one working system.

Apply order follows dependency. The namespace first, so everything else has a home. The ConfigMap next, so pods can read settings at start. The Deployment next, so pods exist. The Service after that, so traffic has a stable address. The Ingress after the Service, so the door points at a real target. The HPA last, so scaling targets a Deployment that exists.

| Step | Object | Why this early |
| :--- | :--- | :--- |
| 1 | namespace | home for the rest |
| 2 | configmap | settings before start |
| 3 | deployment | pods must exist |
| 4 | service | stable inner address |
| 5 | ingress | door to the service |
| 6 | hpa | scales the deployment |

## What Available means

\`\`\`go
status := "Progressing"
if replicas == desired {
	status = "Available"
}
\`\`\`

A rollout reports Progressing while the replica count climbs. It reports Available when all desired replicas run the new version and pass readiness. Between those words lies everything from this module: the scheduler found nodes, limits fit, probes passed, endpoints filled. Available is the summary line for the whole story.

Watch the climb, not just the end. A rollout stuck at 1 of 3 tells you where to look. Pending replicas mean scheduling. Running but not ready replicas mean probes or config. Ready replicas mean the last step is endpoints and ingress. The count localizes the fault.

> **Why it matters:** most failed deploys are order failures in disguise. Fix the order, or make each object tolerate missing peers until they arrive, and the same manifests stop failing. Sequence is a design decision, not a ritual.

## The whole module in one path

A request enters through the Ingress rule. The Service selects ready billing pods by label. The Deployment keeps three copies up through its ReplicaSets. The HPA adjusts the count from CPU. ConfigMaps and Secrets feed settings. Admission rejected the bad spec three lessons ago. The reconciler loop and the object store underneath made every step visible. That path is Kubernetes for a Go developer. The rest is detail.

## The practical rule

Apply in dependency order: namespace, config, workload, service, ingress, autoscaler. Then watch replicas climb to Available. If the climb stops, the stuck count tells you which lesson to reopen.`,
    exercise: `Release day for billing in prod. Print the apply order and the rollout status climb from 0 to 3 replicas.

1. Define \`Manifest\` with \`Kind\` and \`Name\`. List namespace \`billing\`, configmap \`billing-config\`, deployment \`billing\`, service \`billing\`, ingress \`billing\`, and hpa \`billing\`, in that order.
2. Print one apply line per manifest, numbered from 1, as kind slash name.
3. Loop replicas from 0 to 3. Print Progressing below 3 and Available at 3.

\`\`\`
Expected output:
apply 1 namespace/billing
apply 2 configmap/billing-config
apply 3 deployment/billing
apply 4 service/billing
apply 5 ingress/billing
apply 6 hpa/billing
rollout: deployment/billing replicas=0/3 status=Progressing
rollout: deployment/billing replicas=1/3 status=Progressing
rollout: deployment/billing replicas=2/3 status=Progressing
rollout: deployment/billing replicas=3/3 status=Available
\`\`\``,
    hints: [
      "Keep manifests in a slice in dependency order. Number them with the loop index plus one.",
      "Kinds print lowercase here: namespace, configmap, deployment, service, ingress, hpa.",
      "Status is Available only when replicas equals 3. Use a small if else inside the loop.",
    ],
    keyTakeaway:
      "Ship in dependency order (namespace, config, deployment, service, ingress, hpa) and judge the release by replicas climbing to Available.",
    starterCode: `package main

import "fmt"

type Manifest struct {
	Kind string
	Name string
}

func main() {
	manifests := []Manifest{
		{Kind: "namespace", Name: "billing"},
		{Kind: "configmap", Name: "billing-config"},
	}

	// TODO: print apply lines for all six manifests, then the rollout climb.
	fmt.Println(manifests[0].Kind, manifests[0].Name)
}
`,
    solutionCode: `package main

import "fmt"

type Manifest struct {
	Kind string
	Name string
}

func main() {
	manifests := []Manifest{
		{Kind: "namespace", Name: "billing"},
		{Kind: "configmap", Name: "billing-config"},
		{Kind: "deployment", Name: "billing"},
		{Kind: "service", Name: "billing"},
		{Kind: "ingress", Name: "billing"},
		{Kind: "hpa", Name: "billing"},
	}

	for i, m := range manifests {
		fmt.Printf("apply %d %s/%s\\n", i+1, m.Kind, m.Name)
	}
	for replicas := 0; replicas <= 3; replicas++ {
		status := "Progressing"
		if replicas == 3 {
			status = "Available"
		}
		fmt.Printf("rollout: deployment/billing replicas=%d/3 status=%s\\n", replicas, status)
	}
}
`,
    tests: [
      {
        id: "t1",
        description: "Prints the first apply step",
        type: "stdout_contains",
        expected: "apply 1 namespace/billing",
      },
      {
        id: "t2",
        description: "Ends Available at 3 replicas",
        type: "stdout_contains",
        expected: "rollout: deployment/billing replicas=3/3 status=Available",
      },
    ],
  },
];
