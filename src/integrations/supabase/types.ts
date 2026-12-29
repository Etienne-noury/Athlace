export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      alert_preferences: {
        Row: {
          favorite_club_news: boolean
          new_club_city: boolean
          new_club_sport: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          favorite_club_news?: boolean
          new_club_city?: boolean
          new_club_sport?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          favorite_club_news?: boolean
          new_club_city?: boolean
          new_club_sport?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      city_index: {
        Row: {
          city: string
          clubs: number
          department_code: string | null
          postal_code: string | null
          region: string | null
          search: string
        }
        ComputedFields: never
        Insert: {
          city: string
          clubs: number
          department_code?: string | null
          postal_code?: string | null
          region?: string | null
          search: string
        }
        Update: {
          city?: string
          clubs?: number
          department_code?: string | null
          postal_code?: string | null
          region?: string | null
          search?: string
        }
        Relationships: []
      }
      club_field_status: {
        Row: {
          club_id: string
          club_value: string | null
          conflict: boolean
          federation_value: string | null
          field: string
          id: string
          locked: boolean
          source: string
          updated_at: string
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          club_id: string
          club_value?: string | null
          conflict?: boolean
          federation_value?: string | null
          field: string
          id?: string
          locked?: boolean
          source: string
          updated_at?: string
          verified_at?: string | null
        }
        Update: {
          club_id?: string
          club_value?: string | null
          conflict?: boolean
          federation_value?: string | null
          field?: string
          id?: string
          locked?: boolean
          source?: string
          updated_at?: string
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "club_field_status_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: false
            referencedRelation: "clubs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "club_field_status_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: false
            referencedRelation: "clubs_public"
            referencedColumns: ["id"]
          },
        ]
      }
      club_prices: {
        Row: {
          amount: number
          club_id: string
          created_at: string
          id: string
          includes_license: boolean
          label: string
          notes: string | null
          period: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          club_id: string
          created_at?: string
          id?: string
          includes_license?: boolean
          label: string
          notes?: string | null
          period?: string
        }
        Update: {
          amount?: number
          club_id?: string
          created_at?: string
          id?: string
          includes_license?: boolean
          label?: string
          notes?: string | null
          period?: string
        }
        Relationships: [
          {
            foreignKeyName: "club_prices_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: false
            referencedRelation: "clubs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "club_prices_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: false
            referencedRelation: "clubs_public"
            referencedColumns: ["id"]
          },
        ]
      }
      club_schedules: {
        Row: {
          category: string | null
          club_id: string
          created_at: string | null
          day: string | null
          discipline: string | null
          end_time: string | null
          id: string
          level: string | null
          notes: string | null
          start_time: string | null
          title: string | null
          venue_name: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          club_id: string
          created_at?: string | null
          day?: string | null
          discipline?: string | null
          end_time?: string | null
          id?: string
          level?: string | null
          notes?: string | null
          start_time?: string | null
          title?: string | null
          venue_name?: string | null
        }
        Update: {
          category?: string | null
          club_id?: string
          created_at?: string | null
          day?: string | null
          discipline?: string | null
          end_time?: string | null
          id?: string
          level?: string | null
          notes?: string | null
          start_time?: string | null
          title?: string | null
          venue_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "club_schedules_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: false
            referencedRelation: "clubs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "club_schedules_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: false
            referencedRelation: "clubs_public"
            referencedColumns: ["id"]
          },
        ]
      }
      club_sport_answers: {
        Row: {
          club_id: string
          id: string
          question_key: string
          updated_at: string
          value: string | null
        }
        ComputedFields: never
        Insert: {
          club_id: string
          id?: string
          question_key: string
          updated_at?: string
          value?: string | null
        }
        Update: {
          club_id?: string
          id?: string
          question_key?: string
          updated_at?: string
          value?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "club_sport_answers_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: false
            referencedRelation: "clubs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "club_sport_answers_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: false
            referencedRelation: "clubs_public"
            referencedColumns: ["id"]
          },
        ]
      }
      club_submissions: {
        Row: {
          admin_note: string | null
          affiliation_match: boolean
          affiliation_number: string | null
          club_id: string | null
          created_at: string
          current_step: number
          id: string
          payload: NonNullable<Json>
          role: string | null
          status: string
          submitted_at: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          admin_note?: string | null
          affiliation_match?: boolean
          affiliation_number?: string | null
          club_id?: string | null
          created_at?: string
          current_step?: number
          id?: string
          payload?: NonNullable<Json>
          role?: string | null
          status?: string
          submitted_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          admin_note?: string | null
          affiliation_match?: boolean
          affiliation_number?: string | null
          club_id?: string | null
          created_at?: string
          current_step?: number
          id?: string
          payload?: NonNullable<Json>
          role?: string | null
          status?: string
          submitted_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "club_submissions_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: false
            referencedRelation: "clubs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "club_submissions_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: false
            referencedRelation: "clubs_public"
            referencedColumns: ["id"]
          },
        ]
      }
      club_venues: {
        Row: {
          accessibility: string[] | null
          address: string | null
          address_complement: string | null
          amenities: string[] | null
          city: string | null
          club_id: string
          created_at: string | null
          id: string
          is_main: boolean | null
          kind: string | null
          latitude: number | null
          longitude: number | null
          name: string | null
          postal_code: string | null
        }
        ComputedFields: never
        Insert: {
          accessibility?: string[] | null
          address?: string | null
          address_complement?: string | null
          amenities?: string[] | null
          city?: string | null
          club_id: string
          created_at?: string | null
          id?: string
          is_main?: boolean | null
          kind?: string | null
          latitude?: number | null
          longitude?: number | null
          name?: string | null
          postal_code?: string | null
        }
        Update: {
          accessibility?: string[] | null
          address?: string | null
          address_complement?: string | null
          amenities?: string[] | null
          city?: string | null
          club_id?: string
          created_at?: string | null
          id?: string
          is_main?: boolean | null
          kind?: string | null
          latitude?: number | null
          longitude?: number | null
          name?: string | null
          postal_code?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "club_venues_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: false
            referencedRelation: "clubs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "club_venues_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: false
            referencedRelation: "clubs_public"
            referencedColumns: ["id"]
          },
        ]
      }
      club_waitlist: {
        Row: {
          club_name: string
          club_role: string | null
          created_at: string
          email: string
          id: string
          members_estimate: string | null
          message: string | null
          needs: string[]
          phone: string | null
          sport: string | null
        }
        ComputedFields: never
        Insert: {
          club_name: string
          club_role?: string | null
          created_at?: string
          email: string
          id?: string
          members_estimate?: string | null
          message?: string | null
          needs?: string[]
          phone?: string | null
          sport?: string | null
        }
        Update: {
          club_name?: string
          club_role?: string | null
          created_at?: string
          email?: string
          id?: string
          members_estimate?: string | null
          message?: string | null
          needs?: string[]
          phone?: string | null
          sport?: string | null
        }
        Relationships: []
      }
      clubs: {
        Row: {
          accepted_aids: string[] | null
          access_conditions: string[] | null
          accessibility: string[] | null
          acronym: string | null
          address: string | null
          address_complement: string | null
          affiliation_number: string | null
          age_categories: string[] | null
          amenities: string[] | null
          annual_events: string | null
          atmosphere: number | null
          audiences: string[] | null
          beginners_accepted: boolean | null
          city: string | null
          claimed_by_club: boolean
          club_verified_at: string | null
          colors: string | null
          committee: string | null
          competition_categories: string[] | null
          competitions: string[] | null
          correspondence_address: string | null
          courses: string[] | null
          created_at: string
          creation_date: string | null
          dance_families: string[] | null
          department_code: string | null
          description: string | null
          discipline: string
          email: string | null
          equipment_provided: string[] | null
          equipment_to_buy: string[] | null
          external_id: string
          facebook_url: string | null
          federation_code: string
          fleet: string | null
          geocode_failed: boolean
          helloasso_url: string | null
          holes_total: number | null
          id: string
          instagram_url: string | null
          installments: boolean | null
          is_hidden: boolean
          kit_image_url: string | null
          labels: string[] | null
          latitude: number | null
          league: string | null
          level: string | null
          licensees_female: number | null
          licensees_senior_female: number | null
          licensees_senior_male: number | null
          licensees_total: number | null
          licensees_youth: number | null
          licensees_youth_female: number | null
          licensees_youth_male: number | null
          linkedin_url: string | null
          logo_url: string | null
          longitude: number | null
          max_age: number | null
          medical_required: boolean | null
          membership_fee: number | null
          min_age: number | null
          name: string
          opening_hours: string | null
          other_conditions: string | null
          other_links: Json | null
          outing_durations: string[] | null
          outing_places: string[] | null
          phone: string | null
          photo_urls: string[] | null
          position_checked_at: string | null
          postal_code: string | null
          practice_info: string | null
          practice_mode: string | null
          practice_types: string[] | null
          price_info: string | null
          qualified_coaches: number | null
          region: string | null
          registration_end: string | null
          registration_start: string | null
          registration_url: string | null
          required_documents: string | null
          required_level: string | null
          rna_number: string | null
          scraped_at: string | null
          season_start: string | null
          seeks_volunteers: boolean | null
          siret: string | null
          source_url: string | null
          sport_notes: string | null
          structure_type: string | null
          sub_disciplines: string[] | null
          teams: Json | null
          tiktok_url: string | null
          trainings: string[] | null
          transports: string[] | null
          trial_sessions: number | null
          twitter_url: string | null
          updated_at: string
          video_url: string | null
          video_urls: string[] | null
          waitlist: boolean | null
          website: string | null
          youtube_url: string | null
        }
        ComputedFields: never
        Insert: {
          accepted_aids?: string[] | null
          access_conditions?: string[] | null
          accessibility?: string[] | null
          acronym?: string | null
          address?: string | null
          address_complement?: string | null
          affiliation_number?: string | null
          age_categories?: string[] | null
          amenities?: string[] | null
          annual_events?: string | null
          atmosphere?: number | null
          audiences?: string[] | null
          beginners_accepted?: boolean | null
          city?: string | null
          claimed_by_club?: boolean
          club_verified_at?: string | null
          colors?: string | null
          committee?: string | null
          competition_categories?: string[] | null
          competitions?: string[] | null
          correspondence_address?: string | null
          courses?: string[] | null
          created_at?: string
          creation_date?: string | null
          dance_families?: string[] | null
          department_code?: string | null
          description?: string | null
          discipline: string
          email?: string | null
          equipment_provided?: string[] | null
          equipment_to_buy?: string[] | null
          external_id: string
          facebook_url?: string | null
          federation_code: string
          fleet?: string | null
          geocode_failed?: boolean
          helloasso_url?: string | null
          holes_total?: number | null
          id?: string
          instagram_url?: string | null
          installments?: boolean | null
          is_hidden?: boolean
          kit_image_url?: string | null
          labels?: string[] | null
          latitude?: number | null
          league?: string | null
          level?: string | null
          licensees_female?: number | null
          licensees_senior_female?: number | null
          licensees_senior_male?: number | null
          licensees_total?: number | null
          licensees_youth?: number | null
          licensees_youth_female?: number | null
          licensees_youth_male?: number | null
          linkedin_url?: string | null
          logo_url?: string | null
          longitude?: number | null
          max_age?: number | null
          medical_required?: boolean | null
          membership_fee?: number | null
          min_age?: number | null
          name: string
          opening_hours?: string | null
          other_conditions?: string | null
          other_links?: Json | null
          outing_durations?: string[] | null
          outing_places?: string[] | null
          phone?: string | null
          photo_urls?: string[] | null
          position_checked_at?: string | null
          postal_code?: string | null
          practice_info?: string | null
          practice_mode?: string | null
          practice_types?: string[] | null
          price_info?: string | null
          qualified_coaches?: number | null
          region?: string | null
          registration_end?: string | null
          registration_start?: string | null
          registration_url?: string | null
          required_documents?: string | null
          required_level?: string | null
          rna_number?: string | null
          scraped_at?: string | null
          season_start?: string | null
          seeks_volunteers?: boolean | null
          siret?: string | null
          source_url?: string | null
          sport_notes?: string | null
          structure_type?: string | null
          sub_disciplines?: string[] | null
          teams?: Json | null
          tiktok_url?: string | null
          trainings?: string[] | null
          transports?: string[] | null
          trial_sessions?: number | null
          twitter_url?: string | null
          updated_at?: string
          video_url?: string | null
          video_urls?: string[] | null
          waitlist?: boolean | null
          website?: string | null
          youtube_url?: string | null
        }
        Update: {
          accepted_aids?: string[] | null
          access_conditions?: string[] | null
          accessibility?: string[] | null
          acronym?: string | null
          address?: string | null
          address_complement?: string | null
          affiliation_number?: string | null
          age_categories?: string[] | null
          amenities?: string[] | null
          annual_events?: string | null
          atmosphere?: number | null
          audiences?: string[] | null
          beginners_accepted?: boolean | null
          city?: string | null
          claimed_by_club?: boolean
          club_verified_at?: string | null
          colors?: string | null
          committee?: string | null
          competition_categories?: string[] | null
          competitions?: string[] | null
          correspondence_address?: string | null
          courses?: string[] | null
          created_at?: string
          creation_date?: string | null
          dance_families?: string[] | null
          department_code?: string | null
          description?: string | null
          discipline?: string
          email?: string | null
          equipment_provided?: string[] | null
          equipment_to_buy?: string[] | null
          external_id?: string
          facebook_url?: string | null
          federation_code?: string
          fleet?: string | null
          geocode_failed?: boolean
          helloasso_url?: string | null
          holes_total?: number | null
          id?: string
          instagram_url?: string | null
          installments?: boolean | null
          is_hidden?: boolean
          kit_image_url?: string | null
          labels?: string[] | null
          latitude?: number | null
          league?: string | null
          level?: string | null
          licensees_female?: number | null
          licensees_senior_female?: number | null
          licensees_senior_male?: number | null
          licensees_total?: number | null
          licensees_youth?: number | null
          licensees_youth_female?: number | null
          licensees_youth_male?: number | null
          linkedin_url?: string | null
          logo_url?: string | null
          longitude?: number | null
          max_age?: number | null
          medical_required?: boolean | null
          membership_fee?: number | null
          min_age?: number | null
          name?: string
          opening_hours?: string | null
          other_conditions?: string | null
          other_links?: Json | null
          outing_durations?: string[] | null
          outing_places?: string[] | null
          phone?: string | null
          photo_urls?: string[] | null
          position_checked_at?: string | null
          postal_code?: string | null
          practice_info?: string | null
          practice_mode?: string | null
          practice_types?: string[] | null
          price_info?: string | null
          qualified_coaches?: number | null
          region?: string | null
          registration_end?: string | null
          registration_start?: string | null
          registration_url?: string | null
          required_documents?: string | null
          required_level?: string | null
          rna_number?: string | null
          scraped_at?: string | null
          season_start?: string | null
          seeks_volunteers?: boolean | null
          siret?: string | null
          source_url?: string | null
          sport_notes?: string | null
          structure_type?: string | null
          sub_disciplines?: string[] | null
          teams?: Json | null
          tiktok_url?: string | null
          trainings?: string[] | null
          transports?: string[] | null
          trial_sessions?: number | null
          twitter_url?: string | null
          updated_at?: string
          video_url?: string | null
          video_urls?: string[] | null
          waitlist?: boolean | null
          website?: string | null
          youtube_url?: string | null
        }
        Relationships: []
      }
      clubs_cleanup_backup: {
        Row: {
          before: NonNullable<Json>
          cleaned_at: string
          club_id: string
          reason: string
        }
        ComputedFields: never
        Insert: {
          before: NonNullable<Json>
          cleaned_at?: string
          club_id: string
          reason: string
        }
        Update: {
          before?: NonNullable<Json>
          cleaned_at?: string
          club_id?: string
          reason?: string
        }
        Relationships: []
      }
      clubs_enriched: {
        Row: {
          address: string | null
          city: string | null
          complement: string | null
          date_creation: string | null
          description: string | null
          discipline: string | null
          distrib: string | null
          email: string | null
          equipements: string[] | null
          external_id: string | null
          federation_code: string
          id: string
          latitude: number | null
          longitude: number | null
          name: string
          phone: string | null
          postal_code: string | null
          region: string | null
          source_url: string
          updated_at: string
          website: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          city?: string | null
          complement?: string | null
          date_creation?: string | null
          description?: string | null
          discipline?: string | null
          distrib?: string | null
          email?: string | null
          equipements?: string[] | null
          external_id?: string | null
          federation_code: string
          id?: string
          latitude?: number | null
          longitude?: number | null
          name: string
          phone?: string | null
          postal_code?: string | null
          region?: string | null
          source_url: string
          updated_at?: string
          website?: string | null
        }
        Update: {
          address?: string | null
          city?: string | null
          complement?: string | null
          date_creation?: string | null
          description?: string | null
          discipline?: string | null
          distrib?: string | null
          email?: string | null
          equipements?: string[] | null
          external_id?: string | null
          federation_code?: string
          id?: string
          latitude?: number | null
          longitude?: number | null
          name?: string
          phone?: string | null
          postal_code?: string | null
          region?: string | null
          source_url?: string
          updated_at?: string
          website?: string | null
        }
        Relationships: []
      }
      equipements_sportifs: {
        Row: {
          acces_libre: boolean | null
          activites: string | null
          adresse: string | null
          city: string | null
          departement: string | null
          external_id: string | null
          famille_equipement: string | null
          id: string
          latitude: number | null
          longitude: number | null
          nom_installation: string | null
          postal_code: string | null
          region: string | null
          type_equipement: string | null
          updated_at: string
          website: string | null
        }
        ComputedFields: never
        Insert: {
          acces_libre?: boolean | null
          activites?: string | null
          adresse?: string | null
          city?: string | null
          departement?: string | null
          external_id?: string | null
          famille_equipement?: string | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          nom_installation?: string | null
          postal_code?: string | null
          region?: string | null
          type_equipement?: string | null
          updated_at?: string
          website?: string | null
        }
        Update: {
          acces_libre?: boolean | null
          activites?: string | null
          adresse?: string | null
          city?: string | null
          departement?: string | null
          external_id?: string | null
          famille_equipement?: string | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          nom_installation?: string | null
          postal_code?: string | null
          region?: string | null
          type_equipement?: string | null
          updated_at?: string
          website?: string | null
        }
        Relationships: []
      }
      events: {
        Row: {
          address: string | null
          city: string
          created_at: string
          description: string
          end_date: string | null
          external_url: string | null
          federation_code: string | null
          id: string
          image_url: string | null
          is_athlace: boolean
          latitude: number | null
          longitude: number | null
          organizer_name: string
          slug: string
          sport_id: string
          start_date: string
          title: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          city: string
          created_at?: string
          description?: string
          end_date?: string | null
          external_url?: string | null
          federation_code?: string | null
          id?: string
          image_url?: string | null
          is_athlace?: boolean
          latitude?: number | null
          longitude?: number | null
          organizer_name: string
          slug: string
          sport_id: string
          start_date: string
          title: string
        }
        Update: {
          address?: string | null
          city?: string
          created_at?: string
          description?: string
          end_date?: string | null
          external_url?: string | null
          federation_code?: string | null
          id?: string
          image_url?: string | null
          is_athlace?: boolean
          latitude?: number | null
          longitude?: number | null
          organizer_name?: string
          slug?: string
          sport_id?: string
          start_date?: string
          title?: string
        }
        Relationships: []
      }
      favorite_cities: {
        Row: {
          city_code: string
          city_name: string
          created_at: string
          id: string
          postal_code: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          city_code: string
          city_name: string
          created_at?: string
          id?: string
          postal_code?: string | null
          user_id: string
        }
        Update: {
          city_code?: string
          city_name?: string
          created_at?: string
          id?: string
          postal_code?: string | null
          user_id?: string
        }
        Relationships: []
      }
      favorite_sports: {
        Row: {
          created_at: string
          id: string
          sport_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          sport_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          sport_id?: string
          user_id?: string
        }
        Relationships: []
      }
      favorites: {
        Row: {
          club_id: string
          created_at: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          club_id: string
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          club_id?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      federation_publication: {
        Row: {
          authorized: boolean
          authorized_at: string | null
          federation_code: string
          note: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          authorized?: boolean
          authorized_at?: string | null
          federation_code: string
          note?: string | null
          updated_at?: string
        }
        Update: {
          authorized?: boolean
          authorized_at?: string | null
          federation_code?: string
          note?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      federation_scraping_status: {
        Row: {
          block_reason: string | null
          check_note: string | null
          last_scraped_on: string | null
          next_step: string | null
          sigle: string
          source_checked_on: string | null
          source_total: number | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          block_reason?: string | null
          check_note?: string | null
          last_scraped_on?: string | null
          next_step?: string | null
          sigle: string
          source_checked_on?: string | null
          source_total?: number | null
          status?: string
          updated_at?: string
        }
        Update: {
          block_reason?: string | null
          check_note?: string | null
          last_scraped_on?: string | null
          next_step?: string | null
          sigle?: string
          source_checked_on?: string | null
          source_total?: number | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      federations_sportives: {
        Row: {
          categorie: string
          id: string
          is_paralympique: boolean
          nom: string
          sigle: string
          site_web: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          categorie: string
          id?: string
          is_paralympique?: boolean
          nom: string
          sigle: string
          site_web: string
          updated_at?: string
        }
        Update: {
          categorie?: string
          id?: string
          is_paralympique?: boolean
          nom?: string
          sigle?: string
          site_web?: string
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          city: string | null
          created_at: string
          full_name: string | null
          id: string
          phone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          city?: string | null
          created_at?: string
          full_name?: string | null
          id: string
          phone?: string | null
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          city?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      sport_questions: {
        Row: {
          active: boolean
          federation_code: string | null
          help: string | null
          id: string
          key: string
          label: string
          options: string[] | null
          sort: number
          type: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          federation_code?: string | null
          help?: string | null
          id?: string
          key: string
          label: string
          options?: string[] | null
          sort?: number
          type?: string
        }
        Update: {
          active?: boolean
          federation_code?: string | null
          help?: string | null
          id?: string
          key?: string
          label?: string
          options?: string[] | null
          sort?: number
          type?: string
        }
        Relationships: []
      }
      stats_cache: {
        Row: {
          data: NonNullable<Json>
          key: string
          refreshed_at: string
        }
        ComputedFields: never
        Insert: {
          data: NonNullable<Json>
          key: string
          refreshed_at?: string
        }
        Update: {
          data?: NonNullable<Json>
          key?: string
          refreshed_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: string
          user_id: string
        }
        Update: {
          id?: string
          role?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      clubs_enriched_public: {
        Row: {
          address: string | null
          city: string | null
          complement: string | null
          date_creation: string | null
          description: string | null
          discipline: string | null
          distrib: string | null
          email: string | null
          external_id: string | null
          federation_code: string | null
          id: string | null
          latitude: number | null
          longitude: number | null
          name: string | null
          phone: string | null
          postal_code: string | null
          region: string | null
          source_url: string | null
          updated_at: string | null
          website: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          city?: string | null
          complement?: string | null
          date_creation?: string | null
          description?: string | null
          discipline?: string | null
          distrib?: string | null
          email?: string | null
          external_id?: string | null
          federation_code?: string | null
          id?: string | null
          latitude?: number | null
          longitude?: number | null
          name?: string | null
          phone?: string | null
          postal_code?: string | null
          region?: string | null
          source_url?: string | null
          updated_at?: string | null
          website?: string | null
        }
        Update: {
          address?: string | null
          city?: string | null
          complement?: string | null
          date_creation?: string | null
          description?: string | null
          discipline?: string | null
          distrib?: string | null
          email?: string | null
          external_id?: string | null
          federation_code?: string | null
          id?: string | null
          latitude?: number | null
          longitude?: number | null
          name?: string | null
          phone?: string | null
          postal_code?: string | null
          region?: string | null
          source_url?: string | null
          updated_at?: string | null
          website?: string | null
        }
        Relationships: []
      }
      club_points_public: {
        Row: {
          accepted_aids: string[] | null
          access_conditions: string[] | null
          accessibility: string[] | null
          acronym: string | null
          address: string | null
          address_complement: string | null
          affiliation_number: string | null
          age_categories: string[] | null
          amenities: string[] | null
          annual_events: string | null
          atmosphere: number | null
          audiences: string[] | null
          beginners_accepted: boolean | null
          city: string | null
          claimed_by_club: boolean | null
          club_verified_at: string | null
          colors: string | null
          committee: string | null
          competition_categories: string[] | null
          competitions: string[] | null
          correspondence_address: string | null
          courses: string[] | null
          created_at: string | null
          creation_date: string | null
          dance_families: string[] | null
          department_code: string | null
          description: string | null
          discipline: string | null
          equipment_provided: string[] | null
          equipment_to_buy: string[] | null
          external_id: string | null
          facebook_url: string | null
          federation_code: string | null
          fleet: string | null
          geocode_failed: boolean | null
          helloasso_url: string | null
          holes_total: number | null
          id: string | null
          instagram_url: string | null
          installments: boolean | null
          kit_image_url: string | null
          labels: string[] | null
          latitude: number | null
          league: string | null
          level: string | null
          licensees_female: number | null
          licensees_senior_female: number | null
          licensees_senior_male: number | null
          licensees_total: number | null
          licensees_youth: number | null
          licensees_youth_female: number | null
          licensees_youth_male: number | null
          linkedin_url: string | null
          logo_url: string | null
          longitude: number | null
          max_age: number | null
          medical_required: boolean | null
          membership_fee: number | null
          min_age: number | null
          name: string | null
          opening_hours: string | null
          other_conditions: string | null
          other_links: Json | null
          outing_durations: string[] | null
          outing_places: string[] | null
          photo_urls: string[] | null
          position_checked_at: string | null
          postal_code: string | null
          practice_info: string | null
          practice_mode: string | null
          practice_types: string[] | null
          price_info: string | null
          qualified_coaches: number | null
          region: string | null
          registration_end: string | null
          registration_start: string | null
          registration_url: string | null
          required_documents: string | null
          required_level: string | null
          rna_number: string | null
          scraped_at: string | null
          season_start: string | null
          seeks_volunteers: boolean | null
          siret: string | null
          source_url: string | null
          sport_notes: string | null
          structure_type: string | null
          sub_disciplines: string[] | null
          teams: Json | null
          tiktok_url: string | null
          trainings: string[] | null
          transports: string[] | null
          trial_sessions: number | null
          twitter_url: string | null
          updated_at: string | null
          video_url: string | null
          video_urls: string[] | null
          waitlist: boolean | null
          website: string | null
          youtube_url: string | null
          is_extra_pin: boolean | null
        }
        Relationships: []
      }
      clubs_public: {
        Row: {
          accepted_aids: string[] | null
          access_conditions: string[] | null
          accessibility: string[] | null
          acronym: string | null
          address: string | null
          address_complement: string | null
          affiliation_number: string | null
          age_categories: string[] | null
          amenities: string[] | null
          annual_events: string | null
          atmosphere: number | null
          audiences: string[] | null
          beginners_accepted: boolean | null
          city: string | null
          claimed_by_club: boolean | null
          club_verified_at: string | null
          colors: string | null
          committee: string | null
          competition_categories: string[] | null
          competitions: string[] | null
          correspondence_address: string | null
          courses: string[] | null
          created_at: string | null
          creation_date: string | null
          dance_families: string[] | null
          department_code: string | null
          description: string | null
          discipline: string | null
          equipment_provided: string[] | null
          equipment_to_buy: string[] | null
          external_id: string | null
          facebook_url: string | null
          federation_code: string | null
          fleet: string | null
          geocode_failed: boolean | null
          helloasso_url: string | null
          holes_total: number | null
          id: string | null
          instagram_url: string | null
          installments: boolean | null
          kit_image_url: string | null
          labels: string[] | null
          latitude: number | null
          league: string | null
          level: string | null
          licensees_female: number | null
          licensees_senior_female: number | null
          licensees_senior_male: number | null
          licensees_total: number | null
          licensees_youth: number | null
          licensees_youth_female: number | null
          licensees_youth_male: number | null
          linkedin_url: string | null
          logo_url: string | null
          longitude: number | null
          max_age: number | null
          medical_required: boolean | null
          membership_fee: number | null
          min_age: number | null
          name: string | null
          opening_hours: string | null
          other_conditions: string | null
          other_links: Json | null
          outing_durations: string[] | null
          outing_places: string[] | null
          photo_urls: string[] | null
          position_checked_at: string | null
          postal_code: string | null
          practice_info: string | null
          practice_mode: string | null
          practice_types: string[] | null
          price_info: string | null
          qualified_coaches: number | null
          region: string | null
          registration_end: string | null
          registration_start: string | null
          registration_url: string | null
          required_documents: string | null
          required_level: string | null
          rna_number: string | null
          scraped_at: string | null
          season_start: string | null
          seeks_volunteers: boolean | null
          siret: string | null
          source_url: string | null
          sport_notes: string | null
          structure_type: string | null
          sub_disciplines: string[] | null
          teams: Json | null
          tiktok_url: string | null
          trainings: string[] | null
          transports: string[] | null
          trial_sessions: number | null
          twitter_url: string | null
          updated_at: string | null
          video_url: string | null
          video_urls: string[] | null
          waitlist: boolean | null
          website: string | null
          youtube_url: string | null
        }
        ComputedFields: never
        Insert: {
          accepted_aids?: string[] | null
          access_conditions?: string[] | null
          accessibility?: string[] | null
          acronym?: string | null
          address?: string | null
          address_complement?: string | null
          affiliation_number?: string | null
          age_categories?: string[] | null
          amenities?: string[] | null
          annual_events?: string | null
          atmosphere?: number | null
          audiences?: string[] | null
          beginners_accepted?: boolean | null
          city?: string | null
          claimed_by_club?: boolean | null
          club_verified_at?: string | null
          colors?: string | null
          committee?: string | null
          competition_categories?: string[] | null
          competitions?: string[] | null
          correspondence_address?: string | null
          courses?: string[] | null
          created_at?: string | null
          creation_date?: string | null
          dance_families?: string[] | null
          department_code?: string | null
          description?: string | null
          discipline?: string | null
          equipment_provided?: string[] | null
          equipment_to_buy?: string[] | null
          external_id?: string | null
          facebook_url?: string | null
          federation_code?: string | null
          fleet?: string | null
          geocode_failed?: boolean | null
          helloasso_url?: string | null
          holes_total?: number | null
          id?: string | null
          instagram_url?: string | null
          installments?: boolean | null
          kit_image_url?: string | null
          labels?: string[] | null
          latitude?: number | null
          league?: string | null
          level?: string | null
          licensees_female?: number | null
          licensees_senior_female?: number | null
          licensees_senior_male?: number | null
          licensees_total?: number | null
          licensees_youth?: number | null
          licensees_youth_female?: number | null
          licensees_youth_male?: number | null
          linkedin_url?: string | null
          logo_url?: string | null
          longitude?: number | null
          max_age?: number | null
          medical_required?: boolean | null
          membership_fee?: number | null
          min_age?: number | null
          name?: string | null
          opening_hours?: string | null
          other_conditions?: string | null
          other_links?: Json | null
          outing_durations?: string[] | null
          outing_places?: string[] | null
          photo_urls?: string[] | null
          position_checked_at?: string | null
          postal_code?: string | null
          practice_info?: string | null
          practice_mode?: string | null
          practice_types?: string[] | null
          price_info?: string | null
          qualified_coaches?: number | null
          region?: string | null
          registration_end?: string | null
          registration_start?: string | null
          registration_url?: string | null
          required_documents?: string | null
          required_level?: string | null
          rna_number?: string | null
          scraped_at?: string | null
          season_start?: string | null
          seeks_volunteers?: boolean | null
          siret?: string | null
          source_url?: string | null
          sport_notes?: string | null
          structure_type?: string | null
          sub_disciplines?: string[] | null
          teams?: Json | null
          tiktok_url?: string | null
          trainings?: string[] | null
          transports?: string[] | null
          trial_sessions?: number | null
          twitter_url?: string | null
          updated_at?: string | null
          video_url?: string | null
          video_urls?: string[] | null
          waitlist?: boolean | null
          website?: string | null
          youtube_url?: string | null
        }
        Update: {
          accepted_aids?: string[] | null
          access_conditions?: string[] | null
          accessibility?: string[] | null
          acronym?: string | null
          address?: string | null
          address_complement?: string | null
          affiliation_number?: string | null
          age_categories?: string[] | null
          amenities?: string[] | null
          annual_events?: string | null
          atmosphere?: number | null
          audiences?: string[] | null
          beginners_accepted?: boolean | null
          city?: string | null
          claimed_by_club?: boolean | null
          club_verified_at?: string | null
          colors?: string | null
          committee?: string | null
          competition_categories?: string[] | null
          competitions?: string[] | null
          correspondence_address?: string | null
          courses?: string[] | null
          created_at?: string | null
          creation_date?: string | null
          dance_families?: string[] | null
          department_code?: string | null
          description?: string | null
          discipline?: string | null
          equipment_provided?: string[] | null
          equipment_to_buy?: string[] | null
          external_id?: string | null
          facebook_url?: string | null
          federation_code?: string | null
          fleet?: string | null
          geocode_failed?: boolean | null
          helloasso_url?: string | null
          holes_total?: number | null
          id?: string | null
          instagram_url?: string | null
          installments?: boolean | null
          kit_image_url?: string | null
          labels?: string[] | null
          latitude?: number | null
          league?: string | null
          level?: string | null
          licensees_female?: number | null
          licensees_senior_female?: number | null
          licensees_senior_male?: number | null
          licensees_total?: number | null
          licensees_youth?: number | null
          licensees_youth_female?: number | null
          licensees_youth_male?: number | null
          linkedin_url?: string | null
          logo_url?: string | null
          longitude?: number | null
          max_age?: number | null
          medical_required?: boolean | null
          membership_fee?: number | null
          min_age?: number | null
          name?: string | null
          opening_hours?: string | null
          other_conditions?: string | null
          other_links?: Json | null
          outing_durations?: string[] | null
          outing_places?: string[] | null
          photo_urls?: string[] | null
          position_checked_at?: string | null
          postal_code?: string | null
          practice_info?: string | null
          practice_mode?: string | null
          practice_types?: string[] | null
          price_info?: string | null
          qualified_coaches?: number | null
          region?: string | null
          registration_end?: string | null
          registration_start?: string | null
          registration_url?: string | null
          required_documents?: string | null
          required_level?: string | null
          rna_number?: string | null
          scraped_at?: string | null
          season_start?: string | null
          seeks_volunteers?: boolean | null
          siret?: string | null
          source_url?: string | null
          sport_notes?: string | null
          structure_type?: string | null
          sub_disciplines?: string[] | null
          teams?: Json | null
          tiktok_url?: string | null
          trainings?: string[] | null
          transports?: string[] | null
          trial_sessions?: number | null
          twitter_url?: string | null
          updated_at?: string | null
          video_url?: string | null
          video_urls?: string[] | null
          waitlist?: boolean | null
          website?: string | null
          youtube_url?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      accept_federation_value: {
        Args: { status_id: string }
        Returns: undefined
      }
      admin_federation_quality: {
        Args: Record<PropertyKey, never>
        Returns: {
          bad_contact: number
          clubs: number
          dept_mismatch: number
          discipline: string
          duplicates: number
          federation_code: string
          gps_territory: number
          hidden: number
          html_entities: number
          last_scraped: string
          no_city: number
          no_contact: number
          no_gps: number
          no_location: number
          no_postal_code: number
          personal_address: number
          verified: number
        }[]
      }
      admin_scraping_stats: {
        Args: Record<PropertyKey, never>
        Returns: {
          clubs: number
          discipline: string
          federation_code: string
          gps: number
          last_import: string
        }[]
      }
      admin_set_club_verified: {
        Args: { p_club: string; p_verified: boolean }
        Returns: undefined
      }
      approve_submission: { Args: { submission_id: string }; Returns: string }
      available_disciplines: {
        Args: Record<PropertyKey, never>
        Returns: {
          clubs: number
          discipline: string
          subs: Json
        }[]
      }
      club_value_as_text: { Args: { v: Json }; Returns: string }
      clubs_in_view: {
        Args: {
          p_disciplines?: string[]
          p_lat: number
          p_lat_max: number
          p_lat_min: number
          p_limit?: number
          p_lng: number
          p_lng_max: number
          p_lng_min: number
          p_offset?: number
          p_q?: string
          p_sub?: string
        }
        Returns: {
          club: Json
          distance_km: number
          total: number
        }[]
      }
      clubs_search: {
        Args: {
          p_disciplines?: string[]
          p_limit?: number
          p_offset?: number
          p_q?: string
          p_sub?: string
        }
        Returns: {
          club: Json
          total: number
        }[]
      }
      clubs_near: {
        Args: {
          p_disciplines?: string[]
          p_lat: number
          p_limit?: number
          p_lng: number
          p_offset?: number
          p_radius_km?: number
          p_region?: string
          p_sub?: string
        }
        Returns: {
          club: Json
          distance_km: number
          total: number
        }[]
      }
      enrich_from_es: { Args: { batch_size?: number }; Returns: Json }
      federation_club_stats: {
        Args: Record<PropertyKey, never>
        Returns: {
          clubs: number
          discipline: string
          federation_code: string
          subs: string[]
        }[]
      }
      get_club_contact: {
        Args: { p_club_id: string }
        Returns: {
          email: string
          phone: string
        }[]
      }
      get_club_for_claim: { Args: { p_club_id: string }; Returns: Json }
      get_clubs_columns: {
        Args: Record<PropertyKey, never>
        Returns: {
          column_name: string
          data_type: string
          udt_name: string
        }[]
      }
      home_stats: { Args: Record<PropertyKey, never>; Returns: Json }
      is_published_club_media: { Args: { p_name: string }; Returns: boolean }
      location_stats: { Args: Record<PropertyKey, never>; Returns: Json }
      map_club_clusters: {
        Args: {
          p_disciplines?: string[]
          p_lat_max: number
          p_lat_min: number
          p_lng_max: number
          p_lng_min: number
          p_location?: string
          p_postal_prefixes?: string[]
          p_precision: number
          p_sub_discipline?: string
        }
        Returns: {
          cnt: number
          lat: number
          lng: number
        }[]
      }
      published_federations: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
      refresh_location_index: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      refresh_stats_cache: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      reject_submission: {
        Args: { note: string; submission_id: string }
        Returns: undefined
      }
      search_cities: {
        Args: { p_limit?: number; p_q?: string }
        Returns: {
          city: string
          clubs: number
          department_code: string
          postal_code: string
          region: string
        }[]
      }
      search_clubs_for_claim: {
        Args: { q: string }
        Returns: {
          city: string
          discipline: string
          federation_code: string
          id: string
          name: string
          postal_code: string
        }[]
      }
      site_stats: { Args: Record<PropertyKey, never>; Returns: Json }
      submission_payload_to_club: {
        Args: { p: Json; p_accessibility: string[]; p_discipline: string }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
